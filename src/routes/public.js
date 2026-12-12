import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import {
  listPublishedMasterclassesWithNextSession, findMasterclassBySlug,
  listUpcomingSessionsForMasterclass, listHouses, getBookableSessionById, listAllUpcomingSessions,
} from '../repositories/masterclasses.js';
import { isUuid } from '../lib/ids.js';
import {
  listPublishedGalleryPhotos, listFaqByTab, insertInquiry, getLoyaltyByPhoneAndBookingCode,
} from '../repositories/content.js';
import {
  getCurrentWeeklyTask, listUpcomingWeeklyTasks, listPastTaskWinners, getTaskParticipantPublic,
} from '../repositories/tasks.js';
import { getBookingWithDetails } from '../repositories/bookings.js';
import { reserveSeat, SessionNotFoundError, TooManyBookingsError } from '../services/booking.js';
import { getOrCreateReferralCode } from '../services/codes.js';
import { bookingInputSchema } from '../schemas/booking.js';
import { contactInquirySchema, birthdayInquirySchema } from '../schemas/inquiry.js';
import { InvalidPhoneError, normalizePhoneAz } from '../lib/phone.js';
import { checkRateLimit } from '../lib/rateLimit.js';

export function createPublicRouter(db) {
  const router = Router();

  // UUID olmayan ID-li URL-lər birbaşa 404 (DB-yə çatmadan).
  for (const name of ['sessionId', 'bookingId', 'id']) {
    router.param(name, (req, res, next, value) => (isUuid(value) ? next() : render404(req, res)));
  }

  router.get('/', async (req, res) => {
    const list = await listPublishedMasterclassesWithNextSession(db);
    const houses = await listHouses(db);
    const sessions = await listAllUpcomingSessions(db);
    // Ana səhifədəki "Növbəti seans" bileti: boş yeri olan ən yaxın seans.
    const nextSession = sessions.find((s) => s.booked < s.capacity) || null;
    // "Bu ay nə düzəldirik" karuseli: yaxın seanslar; seans yoxdursa masterklasslar tarixsiz göstərilir.
    const upcoming = sessions.slice(0, 8);
    const ages = list.map((m) => [m.age_min, m.age_max]).flat();
    const ageRange = ages.length ? { min: Math.min(...ages), max: Math.max(...ages) } : null;
    const houseCounts = {};
    for (const m of list) if (m.house_slug) houseCounts[m.house_slug] = (houseCounts[m.house_slug] || 0) + 1;
    res.render('home.njk', { list, houses, upcoming, nextSession, ageRange, houseCounts });
  });

  router.get('/masterclasses', async (req, res) => {
    const list = await listPublishedMasterclassesWithNextSession(db);
    const houses = await listHouses(db);
    const sessions = await listAllUpcomingSessions(db);
    // Bütün kartlar səhifədə olur, uyğun gəlməyənlər `hidden` ilə gizlənir — JS filtrləri
    // yenidən yükləmədən dəyişir, JS olmadan isə eyni nəticə serverdən gəlir.
    const filters = parseCatalogFilters(req.query, houses);
    const now = new Date();
    for (const s of sessions) {
      s.dayKey = bakuDayKey(s.starts_at);
      s.match = matchesCatalog(filters, { houseSlug: s.house_slug, ageMin: s.age_min, ageMax: s.age_max, dayKey: s.dayKey }, now);
    }
    // Seansı olmayan masterklasslar da göstərilir ("tarix tezliklə"); tarix filtri seçiləndə gizlənir.
    const withSession = new Set(sessions.map((s) => s.masterclass_id));
    const withoutSession = list.filter((m) => !withSession.has(m.id));
    for (const m of withoutSession) {
      m.match = !filters.date && matchesCatalog(filters, { houseSlug: m.house_slug, ageMin: m.age_min, ageMax: m.age_max }, now);
    }
    const houseCounts = {};
    for (const s of sessions) houseCounts[s.house_slug] = (houseCounts[s.house_slug] || 0) + 1;
    for (const m of withoutSession) houseCounts[m.house_slug] = (houseCounts[m.house_slug] || 0) + 1;
    const shown = sessions.filter((s) => s.match).length + withoutSession.filter((m) => m.match).length;
    res.render('catalog.njk', {
      sessions, withoutSession, houses, houseCounts, filters, shown,
      total: sessions.length + withoutSession.length, weeks: groupByWeek(sessions),
    });
  });

  router.get('/m/:slug', async (req, res) => {
    const masterclass = await findMasterclassBySlug(db, req.params.slug);
    if (!masterclass) return render404(req, res);
    const sessions = await listUpcomingSessionsForMasterclass(db, masterclass.id);
    const all = await listPublishedMasterclassesWithNextSession(db);
    const neighbors = all.filter((m) => m.id !== masterclass.id && m.house_id === masterclass.house_id).slice(0, 3);
    const otherNeighbors = all.filter((m) => m.id !== masterclass.id && m.house_id !== masterclass.house_id).slice(0, 3 - neighbors.length);
    res.render('detail.njk', { masterclass, sessions, neighbors: neighbors.concat(otherNeighbors) });
  });

  router.get('/kassa/:sessionId', async (req, res) => {
    const session = await getBookableSessionById(db, req.params.sessionId);
    if (!session) return render404(req, res);
    const masterclass = await findMasterclassBySlugOrId(db, session.masterclass_id);
    res.render('kassa.njk', {
      session, masterclass, idempotencyKey: randomUUID(), errors: {}, formValues: {},
    });
  });

  router.post('/kassa/:sessionId', async (req, res) => {
    const session = await getBookableSessionById(db, req.params.sessionId);
    if (!session) return render404(req, res);
    const masterclass = await findMasterclassBySlugOrId(db, session.masterclass_id);

    // Honeypot: gizli sahə doldurulubsa bot ehtimalı yüksəkdir — heç nə yazmadan sakitcə
    // detala geri göndəririk (bot-a "uğursuzluq" siqnalı vermirik, amma data da yaratmırıq).
    if (req.body.website) {
      return res.redirect(303, `/${req.lang}/m/${masterclass.slug}`);
    }
    // Dəqiqəlik + gündəlik IP həddi (OTP olmadan saxta bron axınına qarşı).
    if (!checkRateLimit(`kassa:${req.ip}`, 5, 60_000) || !checkRateLimit(`kassa-day:${req.ip}`, 20, 86_400_000)) {
      return res.status(429).render('kassa.njk', {
        session, masterclass, idempotencyKey: req.body.idempotencyKey || randomUUID(),
        errors: { generic: true }, formValues: req.body,
      });
    }

    const parsed = bookingInputSchema.safeParse({
      sessionId: req.params.sessionId,
      idempotencyKey: req.body.idempotencyKey || randomUUID(),
      child: { firstName: req.body.childFirstName, birthYear: req.body.childBirthYear ? Number(req.body.childBirthYear) : undefined },
      parent: { fullName: req.body.parentFullName, phone: req.body.parentPhone },
      consent: req.body.consent === 'on',
      marketingConsent: req.body.marketing === 'on',
    });

    if (!parsed.success) {
      return res.status(400).render('kassa.njk', {
        session, masterclass, idempotencyKey: req.body.idempotencyKey || randomUUID(),
        errors: { validation: true }, formValues: req.body,
      });
    }

    try {
      const { booking } = await reserveSeat(db, parsed.data);
      return res.redirect(303, `/${req.lang}/kassa/${req.params.sessionId}/tesdiq/${booking.id}`);
    } catch (err) {
      if (err instanceof InvalidPhoneError) {
        return res.status(400).render('kassa.njk', {
          session, masterclass, idempotencyKey: parsed.data.idempotencyKey,
          errors: { phone: true }, formValues: req.body,
        });
      }
      if (err instanceof SessionNotFoundError) return render404(req, res);
      if (err instanceof TooManyBookingsError) {
        return res.status(429).render('kassa.njk', {
          session, masterclass, idempotencyKey: randomUUID(), errors: { limit: true }, formValues: req.body,
        });
      }
      throw err;
    }
  });

  router.get('/kassa/:sessionId/tesdiq/:bookingId', async (req, res) => {
    const booking = await getBookingWithDetails(db, req.params.bookingId);
    if (!booking || booking.session_id !== req.params.sessionId) return render404(req, res);
    res.render('kassa-tesdiq.njk', { booking });
  });

  router.get('/teqvim', async (req, res) => {
    const sessions = await listAllUpcomingSessions(db);
    const houses = await listHouses(db);
    const houseFilter = req.query.ev || null;
    const filtered = houseFilter ? sessions.filter((s) => s.house_slug === houseFilter) : sessions;

    const byDate = new Map();
    for (const s of filtered) {
      const dateKey = new Date(s.starts_at).toISOString().slice(0, 10);
      if (!byDate.has(dateKey)) byDate.set(dateKey, []);
      byDate.get(dateKey).push(s);
    }
    const dates = [...byDate.keys()].sort();
    const dayFilter = dates.includes(req.query.gun) ? req.query.gun : dates[0];
    const rows = byDate.get(dayFilter) || [];

    res.render('teqvim.njk', { houses, houseFilter, dates, dayFilter, rows, hasAny: filtered.length > 0 });
  });

  router.get('/qalereya', async (req, res) => {
    const houses = await listHouses(db);
    const houseFilter = req.query.ev || null;
    const photos = await listPublishedGalleryPhotos(db, houseFilter);
    res.render('qalereya.njk', { photos, houses, houseFilter });
  });

  router.get('/suallar', async (req, res) => {
    const faqByTab = await listFaqByTab(db);
    res.render('suallar.njk', { faqByTab });
  });

  router.get('/elaqe', async (req, res) => {
    res.render('elaqe.njk', { sent: false });
  });

  router.post('/elaqe', async (req, res) => {
    if (!checkRateLimit(`contact:${req.ip}`, 5, 60_000) || req.body.website) {
      return res.render('elaqe.njk', { sent: true }); // honeypot/rate-limit: bota "uğur" göstər, yazma
    }
    const parsed = contactInquirySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).render('elaqe.njk', { sent: false, error: true, formValues: req.body });
    }
    try {
      const phoneE164 = normalizePhoneAz(parsed.data.phone);
      await insertInquiry(db, { type: 'contact', name: parsed.data.name, phone: phoneE164, message: parsed.data.message });
      res.render('elaqe.njk', { sent: true });
    } catch (err) {
      if (err instanceof InvalidPhoneError) {
        return res.status(400).render('elaqe.njk', { sent: false, error: true, formValues: req.body });
      }
      throw err;
    }
  });

  router.get('/ad-gunu', async (req, res) => {
    res.render('ad-gunu.njk', { sent: false });
  });

  router.post('/ad-gunu', async (req, res) => {
    if (!checkRateLimit(`birthday:${req.ip}`, 5, 60_000) || req.body.website) {
      return res.render('ad-gunu.njk', { sent: true });
    }
    const parsed = birthdayInquirySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).render('ad-gunu.njk', { sent: false, error: true, formValues: req.body });
    }
    try {
      const phoneE164 = normalizePhoneAz(parsed.data.phone);
      await insertInquiry(db, {
        type: 'birthday', name: phoneE164, phone: phoneE164,
        birthdayPackage: parsed.data.package,
        birthdayGuestCount: parsed.data.kids ?? null,
        birthdayDate: parsed.data.date || null,
      });
      res.render('ad-gunu.njk', { sent: true });
    } catch (err) {
      if (err instanceof InvalidPhoneError) {
        return res.status(400).render('ad-gunu.njk', { sent: false, error: true, formValues: req.body });
      }
      throw err;
    }
  });

  router.get('/kampaniyalar', async (req, res) => {
    res.render('kampaniyalar.njk', { lookup: null, lookupError: null });
  });

  router.post('/kampaniyalar/passport', async (req, res) => {
    if (!checkRateLimit(`passport:${req.ip}`, 10, 60_000)) {
      return res.status(429).render('kampaniyalar.njk', { lookup: null, lookupError: true });
    }
    try {
      const phoneE164 = normalizePhoneAz(req.body.phone || '');
      if (!checkRateLimit(`passport:phone:${phoneE164}`, 10, 60_000)) {
        return res.status(429).render('kampaniyalar.njk', { lookup: null, lookupError: true });
      }
      const loyalty = await getLoyaltyByPhoneAndBookingCode(db, phoneE164, (req.body.reference || '').trim().toUpperCase());
      if (!loyalty) {
        return res.render('kampaniyalar.njk', { lookup: null, lookupError: true });
      }
      const referral = await getOrCreateReferralCode(db, loyalty.customer_id);
      res.render('kampaniyalar.njk', { lookup: { ...loyalty, referralCode: referral.code, referralPercent: referral.percent }, lookupError: null });
    } catch (err) {
      if (err instanceof InvalidPhoneError) {
        return res.status(400).render('kampaniyalar.njk', { lookup: null, lookupError: true });
      }
      throw err;
    }
  });

  router.get('/oyun-parki', (req, res) => res.render('oyun-parki.njk', {}));
  // Köhnə oyunlar silindi (2026-11-24) — paylaşılmış köhnə linklər Oyun parkına yönləndirilir
  for (const old of ['yogur', 'pizza', 'rengleme']) {
    router.get(`/oyun-parki/${old}`, (req, res) => res.redirect(301, `/${req.lang}/oyun-parki`));
  }
  router.get('/oyun-parki/toplar', (req, res) => res.render('toplar.njk', {}));
  router.get('/oyun-parki/fiqur', (req, res) => res.render('fiqur.njk', {}));
  router.get('/oyun-parki/qarisdir', (req, res) => res.render('qarisdir.njk', {}));

  router.get('/tapsiriq', async (req, res) => {
    const current = await getCurrentWeeklyTask(db);
    const DAY_MS = 86_400_000;
    let daysLeft = null;
    if (current) {
      const diffDays = Math.floor((Date.now() - new Date(current.unlock_date).getTime()) / DAY_MS);
      daysLeft = Math.max(0, 7 - diffDays);
    }
    const upcomingRaw = await listUpcomingWeeklyTasks(db);
    const upcoming = upcomingRaw.map((t) => ({
      ...t,
      daysUntil: Math.max(1, Math.ceil((new Date(t.unlock_date).getTime() - Date.now()) / DAY_MS)),
    }));
    const winners = await listPastTaskWinners(db, 6);
    res.render('tapsiriq.njk', { current, daysLeft, upcoming, winners });
  });

  router.get('/tapsiriq/sertifikat/:id', async (req, res) => {
    const participant = await getTaskParticipantPublic(db, req.params.id);
    if (!participant) return render404(req, res);
    res.render('sertifikat.njk', { participant });
  });

  router.get('/mexfilik', (req, res) => res.render('mexfilik.njk', {}));

  router.use((req, res) => render404(req, res));

  return router;

  function render404(req, res) {
    res.status(404);
    res.render('404.njk');
  }

  async function findMasterclassBySlugOrId(dbRef, masterclassId) {
    const { rows } = await dbRef.query(
      `SELECT m.*, h.name AS house_name, h.color_hex AS house_color, h.slug AS house_slug
       FROM masterclasses m LEFT JOIN houses h ON h.id = m.house_id WHERE m.id = $1`,
      [masterclassId],
    );
    return rows[0] ?? null;
  }
}

// ---------- Masterklasslar səhifəsi: filtr köməkçiləri ----------
const AGE_BUCKETS = { '4-6': [4, 6], '7-9': [7, 9], '10-12': [10, 12] };
const DATE_FILTERS = new Set(['week', 'weekend', 'month']);
const bakuDayFormatter = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Baku', year: 'numeric', month: '2-digit', day: '2-digit' });

export function bakuDayKey(value) {
  return bakuDayFormatter.format(new Date(value)); // "2026-12-19"
}

function dayKeyToUtc(key) {
  return Date.UTC(Number(key.slice(0, 4)), Number(key.slice(5, 7)) - 1, Number(key.slice(8, 10)));
}

export function parseCatalogFilters(query, houses) {
  let age = AGE_BUCKETS[query.yas] ? query.yas : null;
  // Köhnə ?age=7 linkləri: uyğun yaş qrupuna çevrilir.
  if (!age && query.age) {
    const n = Number(query.age);
    age = Object.keys(AGE_BUCKETS).find((k) => n >= AGE_BUCKETS[k][0] && n <= AGE_BUCKETS[k][1]) || null;
  }
  return {
    age,
    date: DATE_FILTERS.has(query.tarix) ? query.tarix : null,
    house: houses.some((h) => h.slug === query.ev) ? query.ev : null,
  };
}

export function matchesCatalog(filters, item, now = new Date()) {
  if (filters.house && item.houseSlug !== filters.house) return false;
  if (filters.age) {
    const [lo, hi] = AGE_BUCKETS[filters.age];
    if (item.ageMax < lo || item.ageMin > hi) return false;
  }
  if (filters.date) {
    if (!item.dayKey) return false;
    const today = dayKeyToUtc(bakuDayKey(now));
    const day = dayKeyToUtc(item.dayKey);
    const diff = Math.round((day - today) / 86400000);
    if (filters.date === 'week' && (diff < 0 || diff > 6)) return false;
    if (filters.date === 'month' && item.dayKey.slice(0, 7) !== bakuDayKey(now).slice(0, 7)) return false;
    if (filters.date === 'weekend') {
      const wd = new Date(today).getUTCDay(); // Bakı tarixinin həftə günü
      const toSat = wd === 0 ? -1 : 6 - wd; // bazar günü: dünənki şənbə + bu gün
      if (diff < toSat || diff > toSat + 1) return false;
    }
  }
  return true;
}

// Təqvim görünüşü: həftələr (bazar ertəsindən), hər həftədə həftəiçi / şənbə / bazar sütunları.
export function groupByWeek(sessions) {
  const weeks = new Map();
  for (const s of sessions) {
    const key = s.dayKey || bakuDayKey(s.starts_at);
    const day = dayKeyToUtc(key);
    const wd = new Date(day).getUTCDay();
    const monday = day - ((wd + 6) % 7) * 86400000;
    if (!weeks.has(monday)) weeks.set(monday, { monday, weekday: [], sat: [], sun: [] });
    const w = weeks.get(monday);
    (wd === 6 ? w.sat : wd === 0 ? w.sun : w.weekday).push(s);
  }
  return [...weeks.values()].sort((a, b) => a.monday - b.monday).map((w) => {
    const fmt = (ms) => { const d = new Date(ms); return `${String(d.getUTCDate()).padStart(2, '0')}.${String(d.getUTCMonth() + 1).padStart(2, '0')}`; };
    return { ...w, label: `${fmt(w.monday)}–${fmt(w.monday + 6 * 86400000)}`, hasWeekday: w.weekday.length > 0 };
  });
}

