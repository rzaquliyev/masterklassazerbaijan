/* ADMİN PANELİ: ekranlar #ünvanla açılır, bütün məlumat API-dən gəlir */
{
const $ = (id) => document.getElementById(id), all = (q, r = document) => [...r.querySelectorAll(q)], demo = window.MKDEMO;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (n) => $('ic').content.querySelector(`[data-i="${n}"]`).innerHTML;
const AY = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'], HG = ['bazar', 'bazar ertəsi', 'çərşənbə axşamı', 'çərşənbə', 'cümə axşamı', 'cümə', 'şənbə'];
const bugun = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Baku' }).format(new Date());
const gun = (d) => `${+d.slice(8)} ${AY[d.slice(5, 7) - 1]}${d.slice(0, 4) === bugun().slice(0, 4) ? '' : ` ${d.slice(0, 4)}`}`, hefte = (d) => HG[new Date(d + 'T00:00Z').getUTCDay()], qeder = (d) => Math.round((Date.parse(d) - Date.parse(bugun())) / 864e5);
const yaxin = (d) => ({ 0: 'Bu gün', 1: 'Sabah', '-1': 'Dünən' }[qeder(d)] || (qeder(d) > 0 ? `${qeder(d)} gün sonra` : gun(d)));
const evvel = (t) => { const m = Math.max(0, (Date.now() - new Date(t)) / 6e4); return m < 1 ? 'indicə' : m < 60 ? `${m | 0} dəqiqə əvvəl` : m < 1440 ? `${m / 60 | 0} saat əvvəl` : m < 43200 ? `${m / 1440 | 0} gün əvvəl` : gun(new Date(t).toISOString().slice(0, 10)); };
const tel = (t) => String(t || '').replace(/^\+994(\d\d)(\d{3})(\d\d)(\d\d)$/, '0$1 $2 $3 $4');
const HAL = { yeni: 'Yeni', tesdiq: 'Təsdiqlənib', gozleme: 'Gözləmə', geldi: 'Gəldi', gelmedi: 'Gəlmədi', legv: 'Ləğv' }, TH = { qaralama: 'Qaralama', aciq: 'Saytda', legv: 'Ləğv olunub' }, AH = { yeni: 'Yeni', danisilir: 'Danışılır', tesdiq: 'Təsdiqlənib', kecirildi: 'Keçirilib', legv: 'Ləğv' }, EV = { metbex: 'Mətbəx', gil: 'Gil', resm: 'Rəsm', elm: 'Elm' };
const SH = { yeni: 'Yeni', qiymet: 'Qiymət verildi', razi: 'Razılaşdı', geldi: 'Gəldi', itdi: 'Alınmadı' }, MB = { whatsapp: 'WhatsApp', instagram: 'Instagram', zeng: 'Zəng', studiya: 'Studiyaya gəlib', sayt: 'Sayt', diger: 'Digər' };
/* Ad günü: 2019-05-14, ili bilinmirsə 05-14, günü bilinmirsə 2019-05 */
const dg = (d) => { const p = String(d || '').split('-'), [il, ay, g] = p.length === 3 ? p : p[0].length === 4 ? [p[0], p[1]] : ['', p[0], p[1]]; return ay ? `${g ? `${+g} ` : ''}${AY[ay - 1]}${il ? ` ${il}` : ''}` : ''; };
const uuid = () => crypto.randomUUID?.() || '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
const MEKAN = 'Metropark ƏTM, 7-ci mərtəbə';
let men = null, sonIcmal = null, say = 0; // say: köhnə ekranın gec gələn cavabı yenisini əvəz etməsin

/* ---------- SERVER ---------- */
const kodSorus = () => new Promise((ok, no) => {
  const s = $('sual'); s.onclick = null; s.innerHTML = `<form class="f" novalidate autocomplete="off"><h2 id="sual-b">Bu, siz olduğunuzu təsdiqləyin</h2><label>Telefondakı kod<input name="kod" inputmode="numeric" autocomplete="one-time-code" maxlength="7"><small>Müştəri siyahısını yükləmək və silmək üçün soruşulur. 10 dəqiqə etibarlıdır.</small></label><span class="xe" role="alert"></span><div class="duz"><button class="d a" type="submit">Təsdiqlə</button><button class="d" type="button">Geri qayıt</button></div></form>`;
  let oldu = false; const f = s.querySelector('form'); f.querySelector('[type=button]').onclick = () => s.close();
  f.onsubmit = async (e) => { e.preventDefault(); const b = f.querySelector('.a'); if (b.disabled) return; b.disabled = true; try { await api('POST', 'tesdiq', { kod: f.elements.kod.value }); oldu = true; s.close(); } catch (x) { sehv(f, x); } finally { b.disabled = false; } };
  s.onclose = () => (oldu ? ok() : no(new Error('Təsdiqlənmədi, heç nə dəyişmədi.'))); s.showModal();
});
async function api(metod, yol, govde, tekrar) {
  if (demo) return demo.api(metod, yol, govde);
  let r, d; const fayl = govde instanceof Blob;
  try { r = await fetch(`api/${yol}`, { method: metod, headers: { 'x-mk': '1', ...(govde ? { 'Content-Type': fayl ? govde.type : 'application/json' } : {}) }, body: govde ? (fayl ? govde : JSON.stringify(govde)) : undefined }); d = r.ok && yol.startsWith('csv/') ? await r.blob() : await r.json(); } catch { throw new Error('Serverə çatmadı. İnterneti yoxlayıb yenidən basın.'); }
  if (r.status === 428 && !tekrar) { await kodSorus(); return api(metod, yol, govde, true); }
  if (r.status === 401 && men) { men = null; qapi(false, 'Vaxt bitib, yenidən daxil olun.'); }
  if (!r.ok) throw Object.assign(new Error(d.xeta), { sahe: d.sahe }); return d;
}
let xt; const xeber = (m, pis) => { $('xeber').innerHTML = `<div class="${pis ? 'p' : ''}">${esc(m)}</div>`; clearTimeout(xt); xt = setTimeout(() => { $('xeber').innerHTML = ''; }, pis ? 6000 : 3200); };
const isle = async (fn, d) => { if (d) d.disabled = true; try { return await fn(); } catch (e) { xeber(e.message, true); return undefined; } finally { if (d) d.disabled = false; } };
/* "Əminsiniz?" pəncərəsi */
const sorus = (bas, metn, ok) => new Promise((h) => { const s = $('sual'); s.innerHTML = `<h2 id="sual-b">${esc(bas)}</h2><p>${esc(metn)}</p><div class="duz"><button class="d a" value="1" type="button">${esc(ok)}</button><button class="d" type="button" autofocus>Geri qayıt</button></div>`; s.onclick = (e) => { const b = e.target.closest('button'); if (b) { s.returnValue = b.value; s.close(b.value); } }; s.onclose = () => h(s.returnValue === '1'); s.returnValue = ''; s.showModal(); });
/* Forma pəncərəsi: dəyişiklik varsa, bağlamazdan əvvəl soruşur */
const pen = $('pen'); let kirli = false, penBagla = async () => { if (!kirli || await sorus('Dəyişikliklər saxlanmayıb', 'Pəncərəni bağlasanız, yazdıqlarınız itəcək.', 'Saxlamadan bağla')) { kirli = false; pen.close(); } };
function penAc(bas, ic_, ok, saxla, { gen = false, sol = '' } = {}) {
  pen.className = gen ? 'gen' : ''; pen.innerHTML = `<form novalidate autocomplete="off"><div class="pb"><h2 id="pen-b">${esc(bas)}</h2><button class="x" type="button" data-bagla aria-label="Bağla">${ic('x')}</button></div><div class="pg">${ic_}</div><div class="pf"><span class="xe" role="alert"></span>${sol}<button class="d a" type="submit">${esc(ok)}</button></div></form>`;
  const f = pen.querySelector('form'); kirli = false; f.oninput = (e) => { kirli = true; e.target.removeAttribute('aria-invalid'); f.querySelector('.xe').textContent = ''; };
  f.onclick = (e) => e.target.closest('[data-bagla]') && penBagla();
  f.onsubmit = async (e) => { e.preventDefault(); const b = f.querySelector('.pf .a'); if (b.disabled) return; b.disabled = true; try { await saxla(f); kirli = false; pen.close(); } catch (x) { sehv(f, x); } finally { b.disabled = false; } };
  pen.showModal(); pen.scrollTop = 0; return f;
}
pen.addEventListener('cancel', (e) => { e.preventDefault(); penBagla(); });
const sehv = (f, x) => { f.querySelector('.xe').textContent = x.message; const el = x.sahe && f.elements[x.sahe]; if (el?.focus) { el.setAttribute('aria-invalid', 'true'); el.focus(); } };
const deyer = (f, n) => f.elements[n].type === 'checkbox' ? f.elements[n].checked : f.elements[n].value.trim();

/* ---------- WHATSAPP ---------- */
const mesajAz = { tesdiq: (q) => `Salam, ${q.ad}! "${q.tedbir}" üçün yeriniz təsdiqləndi.\n${gun(q.tarix)}${q.saat ? `, saat ${q.saat}` : ''}\n${MEKAN}\nUşaq sayı: ${q.say}\nKodunuz: ${q.kod}`,
  xatirlat: (q) => `Salam, ${q.ad}! ${yaxin(q.tarix)}${q.saat ? ` saat ${q.saat}-da` : ''} "${q.tedbir}" master-klassında sizi gözləyirik.\n${MEKAN}`,
  gozleme: (q) => `Salam, ${q.ad}! "${q.tedbir}" (${gun(q.tarix)}) üçün yer açıldı. Gəlmək istəyirsiniz?`,
  legv: (q) => `Salam, ${q.ad}! Təəssüf ki, "${q.tedbir}" (${gun(q.tarix)}) keçirilməyəcək. Başqa tarix təklif edə bilərik.`, salam: (q) => `Salam, ${q.ad}!`, adgunu: (q) => `Salam, ${q.ad}! Ad günü tədbiri üçün yazırıq.`,
  sorgu: (q) => { const n = `"${q.movzu}"${q.say ? `, ${q.say} uşaq` : ''}`, p = q.qiymet == null ? '' : `\nQiymət: ${q.qiymet} AZN`; return q.hal === 'razi' ? `Salam, ${q.ad}! ${n}${q.tarix ? `\nGün: ${gun(q.tarix)}` : ''}${p}\nGörüşənədək!` : q.hal === 'geldi' ? `Salam, ${q.ad}! Bizi seçdiyiniz üçün təşəkkür edirik.` : `Salam, ${q.ad}! Sorğunuzu aldıq: ${n}.${p}${q.hal === 'qiymet' ? '\nSualınız varsa, yazın. Uyğun günü birlikdə seçək.' : ''}`; },
  tebrik: (t, m) => m.replaceAll('{valideyn}', t.valideyn).replaceAll('{uşaq}', t.usaq) };
/* Müştəri saytda hansı dildə yazılıbsa, hazır mesaj da o dildə açılır. Tədbirin adı "Tərcümələr" bölməsindən gəlir */
const DA = { az: 'Azərbaycan dili', ru: 'Rus dili', en: 'İngilis dili' }, tr = (s, d) => sonIcmal?.tercume?.[s]?.[d] || s, YERD = { ru: 'ТЦ Metropark, 7-й этаж', en: 'Metropark Mall, 7th floor' };
const AYD = { ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };
const gd = (t, d) => `${+t.slice(8)} ${AYD[d][t.slice(5, 7) - 1]}`, mv = (q, d) => { const P = q.movzu.split(', '); return P.map((x) => tr(x, d)).join(', '); };
const MD = {
  ru: {
    tesdiq: (q) => `Здравствуйте, ${q.ad}! Ваша запись на «${tr(q.tedbir, 'ru')}» подтверждена.\n${gd(q.tarix, 'ru')}${q.saat ? `, ${q.saat}` : ''}\n${YERD.ru}\nКоличество детей: ${q.say}\nВаш код: ${q.kod}`,
    xatirlat: (q) => `Здравствуйте, ${q.ad}! Ждём вас на мастер-классе «${tr(q.tedbir, 'ru')}»: ${gd(q.tarix, 'ru')}${q.saat ? `, ${q.saat}` : ''}.\n${YERD.ru}`,
    gozleme: (q) => `Здравствуйте, ${q.ad}! Освободилось место на «${tr(q.tedbir, 'ru')}» (${gd(q.tarix, 'ru')}). Хотите прийти?`,
    legv: (q) => `Здравствуйте, ${q.ad}! К сожалению, «${tr(q.tedbir, 'ru')}» (${gd(q.tarix, 'ru')}) не состоится. Можем предложить другую дату.`,
    salam: (q) => `Здравствуйте, ${q.ad}!`, adgunu: (q) => `Здравствуйте, ${q.ad}! Пишу по поводу дня рождения.`,
    sorgu: (q) => { const n = `«${mv(q, 'ru')}»${q.say ? `, детей: ${q.say}` : ''}`, p = q.qiymet == null ? '' : `\nЦена: ${q.qiymet} AZN`; return q.hal === 'razi' ? `Здравствуйте, ${q.ad}! ${n}${q.tarix ? `\nДата: ${gd(q.tarix, 'ru')}` : ''}${p}\nДо встречи!` : q.hal === 'geldi' ? `Здравствуйте, ${q.ad}! Спасибо, что выбрали нас.` : `Здравствуйте, ${q.ad}! Мы получили ваш запрос: ${n}.${p}${q.hal === 'qiymet' ? '\nЕсли есть вопросы, пишите. Вместе выберем удобный день.' : ''}`; },
  },
  en: {
    tesdiq: (q) => `Hello ${q.ad}! Your booking for “${tr(q.tedbir, 'en')}” is confirmed.\n${gd(q.tarix, 'en')}${q.saat ? `, ${q.saat}` : ''}\n${YERD.en}\nNumber of children: ${q.say}\nYour code: ${q.kod}`,
    xatirlat: (q) => `Hello ${q.ad}! We look forward to seeing you at “${tr(q.tedbir, 'en')}” on ${gd(q.tarix, 'en')}${q.saat ? ` at ${q.saat}` : ''}.\n${YERD.en}`,
    gozleme: (q) => `Hello ${q.ad}! A place has opened up for “${tr(q.tedbir, 'en')}” (${gd(q.tarix, 'en')}). Would you like to come?`,
    legv: (q) => `Hello ${q.ad}! Unfortunately, “${tr(q.tedbir, 'en')}” (${gd(q.tarix, 'en')}) will not take place. We can offer you another date.`,
    salam: (q) => `Hello ${q.ad}!`, adgunu: (q) => `Hello ${q.ad}! I’m writing about the birthday party.`,
    sorgu: (q) => { const n = `“${mv(q, 'en')}”${q.say ? `, number of children: ${q.say}` : ''}`, p = q.qiymet == null ? '' : `\nPrice: ${q.qiymet} AZN`; return q.hal === 'razi' ? `Hello ${q.ad}! ${n}${q.tarix ? `\nDate: ${gd(q.tarix, 'en')}` : ''}${p}\nSee you soon!` : q.hal === 'geldi' ? `Hello ${q.ad}! Thank you for choosing us.` : `Hello ${q.ad}! We’ve received your request: ${n}.${p}${q.hal === 'qiymet' ? '\nIf you have any questions, just write. Let’s pick a day that suits you.' : ''}`; },
  },
};
const mesaj = Object.fromEntries(Object.entries(mesajAz).map(([k, f]) => [k, (q, m) => (k === 'tebrik' ? f(q, tr(m, q.dil)) : (MD[q.dil]?.[k] || f)(q))]));
const dn = (q) => (q.dil && q.dil !== 'az' ? `<span class="h dl">${DA[q.dil]}</span>` : '');
const wa = (t, m, c = 'k', yazi = 'WhatsApp', data = '') => t ? `<a class="d ${c}" href="https://wa.me/${esc(t.replace(/\D/g, ''))}?text=${encodeURIComponent(m)}" target="_blank" rel="noopener" data-wa ${data}>${ic('wa')}${esc(yazi)}</a>` : '';
document.addEventListener('click', (e) => { if (demo && e.target.closest('[data-wa]')) { e.preventDefault(); xeber('Sınaqda WhatsApp açılmır: buradakı nömrələr uydurmadır.'); } }, true);

/* ---------- ORTAQ HİSSƏLƏR ---------- */
const hal = (h, m = HAL) => `<span class="h ${h}">${m[h]}</span>`;
const yerler = (t) => { const c = esc(t.reng); if (t.yer == null) return `<div class="yer"><span style="margin:0">${t.dolu} uşaq yazılıb, yer sayı yoxdur</span></div>`; const y = `<span>${t.dolu} / ${t.yer}${t.dolu >= t.yer ? ', dolub' : ''}${t.gozleme ? `, ${t.gozleme} gözləyir` : ''}</span>`; return `<div class="yer" style="--c:${c};--f:${t.dolu / t.yer * 100}%">${t.yer <= 16 ? [...Array(t.yer)].map((_, i) => `<i class="${i < t.dolu ? 'd1' : ''}"></i>`).join('') : '<div class="dol"></div>'}${y}</div>`; };
const usaq = (q) => `${q.say} uşaq${q.yas ? `, ${q.yas} yaş` : ''}`, bos = (m) => `<p class="say0">${m}</p>`, vaxt = (t) => `${gun(t.tarix)}, ${hefte(t.tarix)}${t.saat ? `, ${t.saat}` : ''}`;
const bas = (h, p = '', d = '', geri = '') => `${geri ? `<a class="geri" href="#${geri[0]}">${ic('geri')}${geri[1]}</a>` : ''}<div class="bas"><div><h1>${h}</h1>${p ? `<p>${p}</p>` : ''}</div><div class="duz">${d}</div></div>`;
const halSec = (q) => `<select class="h ${q.hal}" data-hal="${q.id}" aria-label="${esc(q.ad)}: vəziyyət">${Object.entries(HAL).map(([k, v]) => `<option value="${k}"${k === q.hal ? ' selected' : ''}>${v}</option>`).join('')}</select>`;

const shSec = (q) => `<select class="h ${q.hal}" data-sh="${q.id}" aria-label="${esc(q.ad)}: mərhələ">${Object.entries(SH).map(([k, v]) => `<option value="${k}"${k === q.hal ? ' selected' : ''}>${v}</option>`).join('')}</select>`;
/* Sorğu sətri: qiymət yazılmayıbsa əsas iş "Qiymət yaz", yazılıbsa göndərməkdir */
const sorguSetr = (q, adsiz) => { const g = -qeder(new Date(q.deyisib).toISOString().slice(0, 10)); sorguSetr.m.set(q.id, q); return `<li><div>${adsiz ? `<b>${esc(q.movzu)}</b>` : `<b><a href="#musteri/${q.musteri_id}">${esc(q.ad)}</a></b> <span class="soft">${tel(q.telefon)}</span> ${dn(q)}<p class="mv">${esc(q.movzu)}</p>`}<p>${[q.say && `${q.say} uşaq`, q.yer && esc(q.yer), q.qiymet != null && `<b>${q.qiymet} AZN</b>`, q.tarix && gun(q.tarix), MB[q.menbe], evvel(q.yaranib)].filter(Boolean).join(', ')}${q.hal === 'qiymet' && g >= 3 ? `. <b class="gec">${g} gündür cavab yoxdur</b>` : ''}</p>${q.qeyd ? `<p>${esc(q.qeyd)}</p>` : ''}</div><div class="duz">${shSec(q)}${q.qiymet == null && q.hal === 'yeni' ? `<button class="d k a" type="button" data-sdeyis="${q.id}">Qiymət yaz</button>` : `<button class="d k" type="button" data-sdeyis="${q.id}">${ic('qelem')}Dəyiş</button>`}${q.hal === 'itdi' ? '' : wa(q.telefon, mesaj.sorgu(q), 'k', q.hal === 'qiymet' && q.qiymet != null ? 'Qiyməti göndər' : 'Yaz')}</div></li>`; };
sorguSetr.m = new Map();
const tebSetr = (t, metn) => `<li><div><b><a href="#musteri/${t.musteri_id}">${esc(t.usaq)}</a></b>${t.yas ? ` <span class="soft">${t.yas} yaş</span>` : ''}<p>${t.qalan < 0 ? `${gun(t.tarix)} idi, təbrik edilməyib` : t.qalan ? `${gun(t.tarix)}, ${yaxin(t.tarix).toLowerCase()}` : '<b>Bu gün</b>'}. Valideyn: ${esc(t.valideyn)}</p></div><div class="duz">${t.edilib ? `<span class="h tesdiq">Təbrik edilib</span><button class="keci" type="button" data-teb="${t.musteri_id}" data-u="${esc(t.usaq)}" data-il="${t.il}" data-geri>Geri al</button>` : t.qalan <= 0 ? wa(t.telefon, mesaj.tebrik(t, metn), 'k w', 'Təbrik et', `data-teb="${t.musteri_id}" data-u="${esc(t.usaq)}" data-il="${t.il}"`) : ''}</div></li>`;

/* ---------- EKRANLAR ---------- */
const E = {
  async bugun() {
    const d = await icmal(), n = d.tedbirler[0], g = new Date().toLocaleString('en-GB', { hour: 'numeric', timeZone: 'Asia/Baku' }), sg = d.bugun, tb = d.tebrik.filter((t) => t.qalan <= 0), ty = d.tebrik.filter((t) => t.qalan > 0);
    const yeni = d.yeni.map((q) => `<li><div><b><a href="#musteri/${q.musteri_id}">${esc(q.ad)}</a></b> <span class="soft">${tel(q.telefon)}</span><p>${esc(q.tedbir)}, ${gun(q.tarix)}. ${usaq(q)}. ${evvel(q.yaranib)}</p></div><div class="duz">${wa(q.telefon, mesaj.tesdiq(q), 'k w', 'Təsdiqlə və yaz', `data-tesdiq="${q.id}"`)}<button class="d k" type="button" data-tesdiq="${q.id}">${ic('ok')}Təsdiqlə</button></div></li>`).join('');
    return `${bas(`${g < 6 ? 'Gecəniz xeyrə' : g < 12 ? 'Sabahınız xeyir' : g < 18 ? 'Salam' : 'Axşamınız xeyir'}, ${esc(men.ad)}`, `${gun(sg)}, ${hefte(sg)}`, `<button class="d" type="button" data-myeni>${ic('arti')}Müştəri əlavə et</button>`)}
    <a class="keci" href="#statistika/7" style="margin:-12px 0 20px">Bu gün ${d.say.ziyaret} ziyarətçi, ${d.say.wa} WhatsApp keçidi</a>
    ${d.sehvGiris ? `<p class="sinaq">Əvvəlki girişinizdən bəri ${d.sehvGiris} uğursuz giriş cəhdi olub. <a class="keci" href="#giris">Bax</a></p>` : ''}${d.tercumesiz ? `<p class="sinaq">${d.tercumesiz} mətnin rusca və ya ingiliscəsi yoxdur. <a class="keci" href="#sayt/tercume">Yazın</a></p>` : ''}${d.huquqi === false ? `<p class="sinaq">Razılıq mətnində hüquqi adınız yoxdur. <a class="keci" href="#sayt/huquqi">Yazın</a></p>` : ''}${n ? `<section class="nov"><img src="${esc(n.boyuk)}" alt=""><div><span class="gun"><b>${yaxin(n.tarix)}</b>, ${vaxt(n)}</span><h2>${esc(n.ad)}</h2>${yerler(n)}<a class="d a" href="#tedbir/${n.id}">${qeder(n.tarix) === 0 ? 'Gələnləri qeyd et' : 'Yazılanlara bax'}${ic('irel')}</a></div></section>` : `<section class="bl">${bos('Qarşıda açıq tədbir yoxdur.')}<button class="d a" type="button" data-tedbir="0">Tədbir yarat</button></section>`}
    ${tb.length ? `<section class="bl tb"><h2>${ic('tort')}Ad günü təbriki</h2><ul class="sir">${tb.map((t) => tebSetr(t, d.tebrikMetni)).join('')}</ul></section>` : ''}
    <div class="iki"><div>${d.sorgu.length ? `<section class="bl"><h2>Qiymət sorğuları <small>${d.sorgu.length}</small></h2><ul class="sir">${d.sorgu.map((q) => sorguSetr(q)).join('')}</ul></section>` : ''}<section class="bl"><h2>Cavab gözləyənlər ${d.yeni.length ? `<small>${d.yeni.length}</small>` : ''}</h2>${yeni ? `<ul class="sir">${yeni}</ul>` : bos('Hamısına cavab verilib.')}</section>
    ${d.gozleme.length ? `<section class="bl"><h2>Yer açılıb, gözləyən var</h2><ul class="sir">${d.gozleme.map((q) => `<li><div><b>${esc(q.ad)}</b><p>${esc(q.tedbir)}, ${gun(q.tarix)}. ${usaq(q)}</p></div><div class="duz">${wa(q.telefon, mesaj.gozleme(q), 'k', 'Soruş')}<button class="d k" type="button" data-tesdiq="${q.id}">${ic('ok')}Yerə keçir</button></div></li>`).join('')}</ul></section>` : ''}</div>
    <div>${d.yarimciq.length ? `<section class="bl"><h2>Gəlişi yazılmayıb</h2><ul class="sir">${d.yarimciq.map((t) => `<li><div><b><a href="#tedbir/${t.id}">${esc(t.ad)}</a></b><p>${gun(t.tarix)}, ${t.say} yazılış qalıb</p></div></li>`).join('')}</ul></section>` : ''}
    ${ty.length ? `<section class="bl"><h2>Yaxınlaşan ad günləri</h2><ul class="sir">${ty.slice(0, 6).map((t) => tebSetr(t, d.tebrikMetni)).join('')}</ul></section>` : ''}<section class="bl"><h2>Ad günü tədbirləri</h2>${d.adgunu.length ? `<ul class="sir">${d.adgunu.map((a) => `<li><div><b><a href="#adgunu">${esc(a.ad)}</a></b><p>${a.tarix ? vaxt(a) : 'Gün seçilməyib'}${a.say ? `, ${a.say} uşaq` : ''}</p></div>${hal(a.hal, AH)}</li>`).join('')}</ul>` : bos('Yeni sorğu yoxdur.')}</section>
    ${d.tedbirler.length > 1 ? `<section class="bl"><h2>Sonrakı tədbirlər</h2><ul class="sir">${d.tedbirler.slice(1, 5).map((t) => `<li><div><b><a href="#tedbir/${t.id}">${esc(t.ad)}</a></b><p>${vaxt(t)}</p></div><span class="soft">${t.dolu}${t.yer ? ` / ${t.yer}` : ''}</span></li>`).join('')}</ul></section>` : ''}</div></div>`;
  },
  async tedbir(id) {
    if (id) return tedbirBir(id);
    const d = await api('GET', 'tedbir'), g = bugun(), st = (t) => `<li class="${t.tarix < g ? 'kohne' : ''}"><a href="#tedbir/${t.id}"><img src="${esc(t.sekil)}" alt=""><div><b>${esc(t.ad)}</b><p>${vaxt(t)}${t.hal !== 'aciq' ? ` ${hal(t.hal, TH)}` : ''}${t.numune ? ' <span class="h">Nümunə</span>' : ''}</p></div><div class="yr">${yerler(t)}</div>${ic('irel')}</a></li>`;
    const q = d.filter((t) => t.tarix >= g), k = d.filter((t) => t.tarix < g).reverse();
    return `${bas('Tədbirlər', 'Saytdakı təqvim buradan dolur.', `<button class="d a" type="button" data-tedbir="0">${ic('arti')}Yeni tədbir</button>`)}<section class="bl"><h2>Qarşıda</h2>${q.length ? `<ul class="sir ted">${q.map(st).join('')}</ul>` : bos('Hələ tədbir yoxdur. Yeni tədbir yaradanda saytın təqvimində görünəcək.')}</section>${k.length ? `<section class="bl"><h2>Keçirilib</h2><ul class="sir ted">${k.map(st).join('')}</ul></section>` : ''}`;
  },
  async yazilan() {
    return `${bas('Qeydiyyatlar', 'Saytdan gələn və əl ilə yazılan bütün qeydiyyatlar.', `<button class="d" type="button" data-csv="csv/qeydiyyat">${ic('yukle')}Excel üçün yüklə</button><button class="d a" type="button" data-elave>${ic('arti')}Əl ilə yaz</button>`)}
    <div class="suz"><div class="ax">${ic('axtar')}<input type="search" id="axtar" placeholder="Ad, nömrə və ya kod" aria-label="Qeydiyyat axtar"></div><div class="cip" id="cip" role="group" aria-label="Vəziyyət"><button type="button" data-h="" aria-pressed="true">Hamısı</button>${Object.entries(HAL).map(([k, v]) => `<button type="button" data-h="${k}" aria-pressed="false">${v}</button>`).join('')}</div></div><div id="siy"></div>`;
  },
  async sorgu() {
    return `${bas('Sorğular', 'Qiymət soruşanlar: saytdan gələn və əl ilə yazılan.', `<button class="d" type="button" data-csv="csv/sorgu">${ic('yukle')}Excel üçün yüklə</button><button class="d a" type="button" data-myeni>${ic('arti')}Sorğu əlavə et</button>`)}
    <div class="suz"><div class="ax">${ic('axtar')}<input type="search" id="axtar" placeholder="Ad, nömrə, master-klass və ya yer" aria-label="Sorğu axtar"></div><div class="cip" id="cip" role="group" aria-label="Mərhələ"><button type="button" data-h="" aria-pressed="true">Açıq</button>${Object.entries(SH).map(([k, v]) => `<button type="button" data-h="${k}" aria-pressed="false">${v}</button>`).join('')}</div></div><div id="siy"></div>`;
  },
  async musteri(id) {
    if (id) return musteriBir(id);
    return `${bas('Müştərilər', 'Hər nömrə bir dəfə düşür: saytdan özü, WhatsApp və Instagram-dan siz əlavə edirsiniz.', `<button class="d" type="button" data-csv="csv/musteri">${ic('yukle')}Excel üçün yüklə</button><button class="d a" type="button" data-myeni>${ic('arti')}Müştəri əlavə et</button>`)}<div class="suz"><div class="ax">${ic('axtar')}<input type="search" id="axtar" placeholder="Valideyn, uşaq və ya nömrə" aria-label="Müştəri axtar"></div></div><div id="siy"></div>`;
  },
  async adgunu() {
    const [d, tb] = await Promise.all([api('GET', 'adgunu'), api('GET', 'tebrik')]), L = tb.siyahi, ay = Object.groupBy ? Object.groupBy(L.filter((t) => t.qalan > 14), (t) => t.tarix.slice(0, 7)) : L.filter((t) => t.qalan > 14).reduce((o, t) => ((o[t.tarix.slice(0, 7)] ||= []).push(t), o), {}); E.adgunu.d = d; E.adgunu.metn = tb.metn;
    return `${bas('Ad günləri', 'Uşaqların ad günləri və ad günü tədbirləri.', `<button class="d" type="button" data-tmetn>${ic('qelem')}Təbrik mətni</button>`)}
    <section class="bl"><h2>Uşaqların ad günləri ${L.length ? `<small>${L.length}</small>` : ''}</h2>${L.length ? `${L.some((t) => t.qalan <= 14) ? `<ul class="sir">${L.filter((t) => t.qalan <= 14).map((t) => tebSetr(t, tb.metn)).join('')}</ul>` : '<p class="soft">Yaxın 2 həftədə ad günü yoxdur.</p>'}${Object.entries(ay).map(([k, l]) => `<details class="ayl"><summary>${AY[k.slice(5) - 1]} ${k.slice(0, 4)} <small>${l.length}</small></summary><ul class="sir">${l.map((t) => tebSetr(t, tb.metn)).join('')}</ul></details>`).join('')}` : bos('Hələ yoxdur. Valideyn saytda yazanda, ya da siz müştərinin uşağına gün və ay yazanda bura düşəcək.')}</section>
    <h2>Ad günü tədbiri sorğuları</h2>${d.length ? `<ul class="sir">${d.map((a) => `<li><div><b><a href="#musteri/${a.musteri_id}">${esc(a.ad)}</a></b> <span class="soft">${tel(a.telefon)}</span><p>${a.tarix ? vaxt(a) : 'Gün seçilməyib'}${a.say ? `, ${a.say} uşaq` : ''}${a.yas ? `, uşaq ${a.yas} yaşında` : ''}${a.qiymet != null ? `, ${a.qiymet} AZN` : ''}. ${evvel(a.yaranib)}</p>${a.qeyd ? `<p>${esc(a.qeyd)}</p>` : ''}</div><div class="duz">${hal(a.hal, AH)}${wa(a.telefon, mesaj.adgunu(a))}<button class="d k" type="button" data-ag="${a.id}">${ic('qelem')}Dəyiş</button></div></li>`).join('')}</ul>` : bos('Hələ ad günü sorğusu yoxdur.')}`;
  },
  async qalereya(id) {
    if (id) return qovluqBir(id);
    const d = await api('GET', 'qalereya'), st = (q) => `<li><a href="#qalereya/${q.id}">${q.uz ? `<img src="${esc(q.uz)}" alt="">` : `<i>${ic('sekil')}</i>`}<b>${esc(q.ad)}</b><p>${[q.tarix ? gun(q.tarix) : '', `${q.say} foto`].filter(Boolean).join(', ')}</p>${q.gorun ? (q.say ? '' : '<span class="h">Boş, saytda görünmür</span>') : '<span class="h qaralama">Gizli</span>'}</a></li>`;
    return `${bas('Qalereya', 'Hər bayram və ya məkan üçün bir qovluq açın, fotoları içinə yükləyin.', `<button class="d a" type="button" data-qov="0">${ic('arti')}Yeni qovluq</button>`)}${Object.entries(QR).map(([k, t]) => { const l = d.filter((q) => q.qrup === k); return `<section class="bl"><h2>${t} ${l.length ? `<small>${l.length}</small>` : ''}</h2>${l.length ? `<ul class="qv">${l.map(st).join('')}</ul>` : bos(k === 'bayram' ? 'Məsələn: Yeni il, Novruz, 8 Mart, Uşaqların Müdafiəsi Günü.' : 'Məsələn: Metropark ƏTM, məktəb, bağça, restoran.')}</section>`; }).join('')}`;
  },
  async statistika(n) { return statEkran(+n || 30); },
  async sayt(b = 'elaqe') { return saytEkran(b); },
  async giris() {
    const d = await api('GET', 'tehlukesizlik');
    return `${bas('Təhlükəsizlik', 'Panelə yalnız siz girirsiniz: gizli ünvan, parol və telefondakı kod.')}
    <section class="bl"><ul class="sir"><li><div><b>Panelin ünvanı</b><p>${demo ? 'Real saytda gizli ünvan burada görünəcək.' : `<code>${esc(location.origin + location.pathname)}</code>`}</p><p>Parol tətbiqində saxlayın, heç kimə göndərməyin.</p></div></li><li><div><b>Parol</b><p>Dəyişəndə başqa cihazlar paneldən çıxır.</p></div><button class="d k" type="button" data-parol>Dəyiş</button></li>
    <li><div><b>Telefondakı kod tətbiqi</b><p>Telefonu dəyişəndə yenidən qurun.</p></div><button class="d k" type="button" data-telefon>Yenidən qur</button></li>
    <li><div><b>Ehtiyat kodlar</b><p>${d.ehtiyat} kod qalıb. Telefon itəndə hər biri bir dəfə işləyir.</p></div><button class="d k" type="button" data-telefon>Yenilərini al</button></li>
    <li><div><b>Açıq cihazlar</b><p>${d.cihaz} cihazda açıqdır. 2 saat toxunulmasa və ya 12 saatdan sonra özü bağlanır.</p></div>${d.cihaz > 1 ? '<button class="d k" type="button" data-basqa>Başqalarından çıx</button>' : ''}</li></ul></section>
    <section class="bl"><h2>Bazadakı şəxslər</h2><p>${d.subyekt} valideyn və uşaq. ${d.subyekt >= 800 ? '<b>1000-ə çatmamış dövlət qeydiyyatını həll edin.</b>' : 'Dövlət qeydiyyatının sizə lazım olub-olmadığını Milli Kibertəhlükəsizlik Agentliyindən yazılı soruşun, 1000 nəfəri gözləməyin.'}</p></section>
    <section class="bl"><h2>Son hadisələr</h2>${d.jurnal.length ? `<table><tbody>${d.jurnal.slice(0, 60).map((x) => `<tr><td>${/Uğursuz/.test(x.hadise) ? `<b class="xe">${esc(x.hadise)}</b>` : esc(x.hadise)}${x.hedef ? `<br><span class="soft">${esc(x.hedef)}</span>` : ''}</td><td class="soft">${evvel(x.vaxt)}</td></tr>`).join('')}</tbody></table>` : bos('Hələ qeyd yoxdur.')}</section>`;
  },
};

async function tedbirBir(id) {
  const t = await api('GET', `tedbir/${id}`), kec = t.tarix <= bugun(), L = t.siyahi, akt = L.filter((q) => !['legv', 'gozleme'].includes(q.hal)), goz = L.filter((q) => q.hal === 'gozleme').reverse(), lg = L.filter((q) => q.hal === 'legv'); tedbirBir.t = t;
  const st = (q) => `<li><div><b><a href="#musteri/${q.musteri_id}">${esc(q.ad)}</a></b> <span class="soft">${tel(q.telefon)}</span><p>${usaq(q)}, ${q.kod}${q.qeyd ? `. ${esc(q.qeyd)}` : ''}</p></div><div class="duz">${kec && !['legv', 'gozleme'].includes(q.hal) && t.hal !== 'legv' ? `<div class="gel" role="group" aria-label="${esc(q.ad)} gəldi?"><button type="button" data-gel="${q.id}" data-v="geldi" aria-pressed="${q.hal === 'geldi'}">Gəldi</button><button type="button" class="yo" data-gel="${q.id}" data-v="gelmedi" aria-pressed="${q.hal === 'gelmedi'}">Gəlmədi</button></div>` : halSec(q)}${wa(q.telefon, t.hal === 'legv' ? mesaj.legv(q) : q.hal === 'gozleme' ? mesaj.gozleme(q) : q.hal === 'yeni' ? mesaj.tesdiq(q) : kec ? mesaj.salam(q) : mesaj.xatirlat(q), 'k', t.hal === 'legv' ? 'Ləğvi yaz' : q.hal === 'yeni' ? 'Təsdiq yaz' : q.hal === 'gozleme' ? 'Soruş' : kec ? 'Yaz' : 'Xatırlat')}</div></li>`;
  const geldi = akt.filter((q) => q.hal === 'geldi').reduce((s, q) => s + q.say, 0);
  return `${bas(esc(t.ad), `${vaxt(t)}. ${t.yas_min}–${t.yas_max} yaş, ${t.qiymet} AZN`, `<button class="d" type="button" data-tedbir="${t.id}">${ic('qelem')}Dəyiş</button><button class="d" type="button" data-suret="${t.id}">${ic('suret')}Başqa günə surət</button><button class="d a" type="button" data-elave="${t.id}">${ic('arti')}Uşaq yaz</button>`, ['tedbir', 'Tədbirlər'])}
  ${t.hal === 'legv' ? '<p class="sinaq">Tədbir ləğv olunub və saytda görünmür. Aşağıdakı düymələrlə valideynlərə xəbər verin.</p>' : t.hal === 'qaralama' ? '<p class="sinaq">Qaralamadır, saytda görünmür. "Dəyiş" düyməsi ilə sayta çıxarın.</p>' : ''}
  <section class="bl">${yerler({ ...t, gozleme: goz.length })}${kec && akt.length ? `<p class="soft" style="margin-top:8px">${geldi} uşaq gəlib.</p>` : ''}</section>
  <section class="bl"><h2>Yazılanlar <small>${akt.length}</small></h2>${akt.length ? `<ul class="sir">${akt.map(st).join('')}</ul>` : bos('Hələ yazılan yoxdur.')}</section>
  ${goz.length ? `<section class="bl"><h2>Gözləmə siyahısı <small>${goz.length}</small></h2><ul class="sir">${goz.map(st).join('')}</ul></section>` : ''}${lg.length ? `<section class="bl"><h2>Ləğv edənlər</h2><ul class="sir">${lg.map(st).join('')}</ul></section>` : ''}
  <div class="duz">${t.hal !== 'legv' && !(t.tarix < bugun()) ? `<button class="d qr" type="button" data-tlegv="${t.id}">Tədbiri ləğv et</button>` : ''}${L.length ? '' : `<button class="d qr" type="button" data-tsil="${t.id}">${ic('sil')}Sil</button>`}</div>`;
}
/* ---------- STATİSTİKA ---------- */
const SD = { 7: '7 gün', 30: '30 gün', 90: '90 gün', 365: '1 il' }, SW = { teklif: 'Təkliflər: "Qiymət soruş"', qeydiyyat: 'Qeydiyyatdan sonra', 'qeydiyyat-xeta': 'Qeydiyyat alınmayanda', devetname: 'Ad günü: "Boş gün soruş"', yarisma: 'Yarışmaya rəsm göndərmək', aciqca: 'Əlaqə: açıqca', sual: 'Haqqımızda: sual', tarix: 'Yeni tarix soruşmaq', elaqe: 'Əlaqə səhifəsi', foto: 'Fotonun silinməsi', diger: 'Digər' };
const SP = { ana: 'Əsas səhifə', 'master-klasslar': 'Master-klasslar', 'ad-gunu': 'Ad günü', oyunlar: 'Oyun və bonus', yarismalar: 'Yarışmalar', qalereya: 'Qalereya', haqqimizda: 'Haqqımızda', elaqe: 'Əlaqə', mexfilik: 'Məxfilik', teklif: 'Təkliflərin səhifələri', 'oyun-xerite': 'Oyun: Çatdırılma xəritəsi', 'oyun-reng': 'Oyun: Rəng dueli', 'oyun-cut': 'Oyun: Cütünü tap' };
const SM = { birbasa: 'Birbaşa və ya bilinmir', instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok', whatsapp: 'WhatsApp', google: 'Google', axtaris: 'Başqa axtarış', diger: 'Başqa sayt' }, SK = { zeng: 'Zəng düyməsi', instagram: 'Instagram-a keçid', xerite: 'Xəritədə yol' }, SC = { telefon: 'Telefon və planşet', komputer: 'Kompüter' };
const eded = (n) => n.toLocaleString('de-DE'), faiz = (a, b) => (b ? `${(a / b * 100).toLocaleString('de-DE', { maximumFractionDigits: 1 })}%` : '–');
/* Bir ölçü, bir qrafik. 45 gündən uzun dövr həftələrə, il isə aylara yığılır */
function sutun(ad, k, G, reng, n) {
  const yig = n > 100 ? (d) => d.slice(0, 7) : n > 45 ? (d, i) => Math.floor((G.length - 1 - i) / 7) : null, B = []; G.forEach((g, i) => { const a = yig ? yig(g.gun, i) : i, s = B.at(-1); if (s && s.a === a) { s.v += g[k]; s.son = g.gun; } else B.push({ a, v: g[k], ilk: g.gun, son: g.gun }); });
  const cem = B.reduce((s, b) => s + b.v, 0), mx = Math.max(...B.map((b) => b.v)), ad_ = (b) => (n > 100 ? `${AY[b.a.slice(5) - 1]} ${b.a.slice(0, 4)}` : b.ilk === b.son ? gun(b.ilk) : `${gun(b.ilk)} – ${gun(b.son)}`), top = mx <= 4 ? 4 : (() => { const p = 10 ** Math.floor(Math.log10(mx)); return [1, 2, 4, 5, 10].map((x) => x * p).find((x) => x >= mx); })();
  return `<figure class="qr-f"><figcaption><b>${ad}</b><span class="soft">${n > 100 ? 'aylar üzrə' : n > 45 ? 'həftələr üzrə' : 'günlər üzrə'}</span></figcaption>${cem ? `<div class="qr-s" style="--c:${reng}"><i class="x1">${eded(top)}</i><i class="x2">${eded(top / 2)}</i><div class="qr-b">${B.map((b) => `<button type="button" data-ip="${esc(ad_(b))}: ${eded(b.v)} ${k === 'wa' ? 'WhatsApp keçidi' : 'ziyarətçi'}" aria-label="${esc(ad_(b))}: ${b.v}"><i style="height:${b.v ? Math.max(2, b.v / top * 100) : 0}%"></i></button>`).join('')}</div></div><div class="qr-x"><span>${n > 100 ? ad_(B[0]) : gun(B[0].ilk)}</span><span>bu ${n > 100 ? 'ay' : 'gün'}</span></div>` : bos('Bu dövrdə hələ yoxdur.')}</figure>`;
}
const siy = (bas_, L, ad, izah = '', bosdu = 'Hələ yoxdur.') => { const mx = Math.max(1, ...L.map((x) => x.say)); return `<section class="bl"><h2>${bas_}</h2>${izah ? `<p class="soft" style="margin:-6px 0 12px">${izah}</p>` : ''}${L.length ? `<ul class="zol">${L.map((x) => `<li><span>${esc(ad ? ad[x.ad] || x.ad : x.ad)}</span><b>${eded(x.say)}</b><i style="width:${x.say / mx * 100}%"></i></li>`).join('')}</ul>` : bos(bosdu)}</section>`; };
async function statEkran(n) {
  if (!SD[n]) n = 30; const d = await api('GET', `statistika?gun=${n}`), c = d.cem, e = d.evvel, kohne = d.basla && qeder(d.basla) <= -(2 * n - 1), muq = (k) => (kohne ? `<small>əvvəlki ${SD[n]}: ${eded(e[k])}</small>` : '');
  return `${bas('Statistika', d.basla ? `${gun(d.basla)} tarixindən sayılır.` : 'Saymağa başladıq. İlk ziyarətdən sonra rəqəmlər burada görünəcək.')}<div class="cip" style="margin-bottom:24px" role="group" aria-label="Dövr">${Object.entries(SD).map(([k, t]) => `<button type="button" data-dovr="${k}" aria-pressed="${+k === n}">${t}</button>`).join('')}</div>
  <dl class="reqem"><div><dt>Ziyarətçi</dt><dd>${eded(c.ziyaret)}</dd>${muq('ziyaret')}</div><div><dt>WhatsApp-a keçən</dt><dd>${eded(c.wa)}</dd>${muq('wa')}</div><div><dt>Ziyarətçidən WhatsApp-a</dt><dd>${faiz(c.wa, c.ziyaret)}</dd>${kohne ? `<small>əvvəlki ${SD[n]}: ${faiz(e.wa, e.ziyaret)}</small>` : ''}</div><div><dt>Qeydiyyat göndərilib</dt><dd>${eded(c.gonderildi)}</dd><small>forma ${eded(c.acildi)} dəfə açılıb</small></div></dl>
  <div class="iki2">${sutun('Ziyarətçi', 'ziyaret', d.gunler, '#6B45BC', n)}${sutun('WhatsApp-a keçən', 'wa', d.gunler, '#0E8F5B', n)}</div><p class="qr-i" id="qr-i" role="status"></p>
  <div class="iki2">${siy('WhatsApp-a hansı düymədən keçirlər', d.wa, SW, `Cəmi ${eded(c.wa_klik)} toxunuş.`)}${siy('Qiyməti soruşulan təkliflər', d.teklif, null, 'Hər sorğuda seçilən master-klasslar.')}${siy('Haradan gəlirlər', d.menbe, SM)}${siy('Açılan səhifələr', d.sehife, SP)}${siy('Digər düymələr', d.klik, SK)}${siy('Cihaz', d.cihaz, SC)}${siy('Saytın dili', d.dil, DA)}</div>
  <section class="bl"><h2>Qiymət sorğuları</h2><p>${(() => { const s = d.sorgu, t = Object.values(s).reduce((a, x) => a + x, 0), r = (s.razi || 0) + (s.geldi || 0); return t ? `Son ${SD[n]} ərzində ${eded(t)} sorğu gəlib: ${Object.keys(SH).filter((k) => s[k]).map((k) => `${SH[k].toLowerCase()} ${eded(s[k])}`).join(', ')}. Razılaşan: ${faiz(r, t)}.` : 'Bu dövrdə hələ yoxdur.'; })()}</p></section>
  <section class="bl"><h2>Stiker albomları</h2><p>${eded(d.albom.cem)} albom kod alıb, ${eded(d.albom.acilan)} albom başqa cihazda da açılıb. Son ${SD[n]} ərzində ${eded(d.albom.aktiv)} albom işlənib.</p></section>
  <section class="bl"><details><summary>Günlər cədvəl şəklində</summary><table><thead><tr><th>Gün</th><th>Ziyarətçi</th><th>WhatsApp</th></tr></thead><tbody>${[...d.gunler].reverse().filter((g) => g.ziyaret || g.wa).map((g) => `<tr><td>${gun(g.gun)}</td><td>${eded(g.ziyaret)}</td><td>${eded(g.wa)}</td></tr>`).join('') || '<tr><td colspan="3">Hələ yoxdur.</td></tr>'}</tbody></table></details></section>
  <section class="bl soft"><h2>Necə sayılır</h2><p>Bir brauzer gündə bir dəfə ziyarətçi sayılır, sabah gəlsə, yenidən sayılır. "WhatsApp-a keçən" düyməyə basandır: mesajı göndərib-göndərmədiyini yalnız WhatsApp-da görürsünüz. Paneli açdığınız brauzerdə sizin öz gəlişləriniz sayılmır. Ad, nömrə və IP yazılmır.</p></section>`;
}

/* ---------- QALEREYA ---------- */
const QR = { bayram: 'Bayramlar', mekan: 'Məkanlar' };
async function qovluqBir(id) {
  const q = await api('GET', `qalereya/${id}`); qovluqBir.q = q;
  return `${bas(esc(q.ad), `${QR[q.qrup]}${q.tarix ? `, ${gun(q.tarix)}` : ''}. ${q.foto.length} foto${q.gorun ? '' : '. Saytda gizlidir'}`, `<button class="d" type="button" data-qov="${q.id}">${ic('qelem')}Dəyiş</button>${q.foto.length ? `<a class="d" href="${demo ? 'qalereya.html' : '/qalereya'}#q-${q.id}" ${demo ? '' : 'target="_blank" rel="noopener"'}>${ic('goz')}Saytda bax</a>` : ''}`, ['qalereya', 'Qalereya'])}
  <section class="bl yuk" id="yuk"><label class="tik"><input type="checkbox" id="icz">Fotolarda üzü görünən uşaqların valideynləri yazılı icazə verib</label><div class="duz"><label class="d a sec" id="sec">${ic('arti')}Foto əlavə et<input type="file" id="ftos" accept="image/jpeg,image/png,image/webp" multiple disabled></label><span class="soft" id="fhal" role="status">İcazəni işarələyin, sonra bir neçə fotonu birdən seçin.</span></div><div class="ged" id="ged" hidden><i></i></div></section>
  <section class="bl">${q.foto.length ? `<ul class="ft">${q.foto.map((f, i) => `<li><img src="${esc(f.kicik)}" loading="lazy" alt="${i + 1}-ci foto">${i ? '' : '<span class="h">Üz qabığı</span>'}<div>${i ? `<button type="button" data-fuz="${f.id}" aria-label="${i + 1}-ci fotonu üz qabığı et" title="Üz qabığı et">${ic('uz')}</button>` : ''}<button type="button" data-fsil="${f.id}" aria-label="${i + 1}-ci fotonu sil" title="Sil">${ic('sil')}</button></div></li>`).join('')}</ul>` : bos('Qovluq boşdur. İlk fotodan sonra saytda görünəcək.')}</section>
  <button class="d qr" type="button" data-qsil="${q.id}">${ic('sil')}Qovluğu sil</button>`;
}
/* Fotolar bir-bir gedir: biri alınmasa, qalanları dayanmır */
async function fotoYukle(L) {
  const q = qovluqBir.q, h = $('fhal'), F = [...L].filter((f) => /^image\/(jpeg|png|webp)$/.test(f.type)), xt = []; let n = 0, son = ''; if (!$('icz')?.checked) return xeber('Əvvəl valideyn icazəsini işarələyin.', true);
  if (!F.length) return xeber('JPG, PNG və ya WebP şəkil seçin. iPhone fotosu HEIC-dirsə, onu telefonun özündən yükləyin.', true); if (fotoYukle.ged) return; fotoYukle.ged = true;
  $('ftos').disabled = $('icz').disabled = true; $('ged').hidden = false; const say = (i) => { if (!h.isConnected) return; h.textContent = `${i + 1} / ${F.length} yüklənir. Səhifəni bağlamayın.`; $('ged').style.setProperty('--f', `${i / F.length * 100}%`); };
  try {
    for (const [i, f] of F.entries()) { say(i); try { await (demo ? demoFoto(q.id, f) : api('POST', `qalereya/${q.id}/foto?icaze=1`, f)); n++; } catch (e) { xt.push(f.name); son = e.message; if (e.sahe === 'dolu' || !men) break; } }
    if (n && men && !demo) await api('POST', `qalereya/${q.id}/bitdi`, { say: n }).catch(() => {});
  } finally { fotoYukle.ged = false; }
  if (!men) return; xeber(xt.length ? `${n} foto yükləndi. ${xt.length} foto alınmadı (${xt.slice(0, 3).join(', ')}): ${son}` : `${n} foto yükləndi${q.gorun ? ', saytda görünür' : ''}.`, !!xt.length); if (location.hash === `#qalereya/${q.id}`) goster();
}
async function demoFoto(id, f) { const b = await createImageBitmap(f), k = Math.min(1, 520 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); const u = c.toDataURL('image/webp', .7); return api('POST', `qalereya/${id}`, { kicik: u, boyuk: u, en: c.width, hund: c.height }); }
async function qovluqPen(id) {
  const q = id ? qovluqBir.q : { qrup: 'bayram', ad: '', tarix: '', gorun: true };
  penAc(id ? 'Qovluğu dəyiş' : 'Yeni foto qovluğu', `<div class="f"><div class="lb">Qrup<div class="gel" role="radiogroup" aria-label="Qrup">${Object.entries(QR).map(([k, t]) => `<label><input type="radio" name="qrup" value="${k}"${k === q.qrup ? ' checked' : ''}>${t}</label>`).join('')}</div></div><label>Qovluğun adı<input name="ad" value="${esc(q.ad)}" maxlength="60" list="qad" placeholder="Bayramın və ya məkanın adı"></label><datalist id="qad">${['Yeni il', 'Novruz', '8 Mart', 'Uşaqların Müdafiəsi Günü', 'Halloween', 'Metropark ƏTM', 'Məktəb', 'Bağça', 'Restoran'].map((x) => `<option value="${x}">`).join('')}</datalist><label>Tarix<input name="tarix" type="date" value="${esc(q.tarix)}"><small>Boş qala bilər. Yeni qovluqlar saytda əvvəl görünür.</small></label><label class="tik"><input type="checkbox" name="gorun"${q.gorun ? ' checked' : ''}>Saytda görünsün</label></div>`, id ? 'Saxla' : 'Yarat', async (f) => {
    const v = { qrup: f.elements.qrup.value, ad: deyer(f, 'ad'), tarix: deyer(f, 'tarix') || null, gorun: deyer(f, 'gorun') }; if (v.ad.length < 2) throw Object.assign(new Error('Qovluğun adını yazın.'), { sahe: 'ad' });
    const r = await api(id ? 'PUT' : 'POST', `qalereya${id ? `/${id}` : ''}`, v); xeber(id ? 'Saxlandı.' : 'Qovluq hazırdır, fotoları əlavə edin.'); location.hash === `#qalereya/${r.id}` ? goster() : (location.hash = `#qalereya/${r.id}`);
  });
}
const BOYA = ['#D4343F', '#2A7DB8', '#A46A00', '#2F8A73', '#7650C6', '#C4561A', '#B8447A'];
async function musteriBir(id) {
  const [m, p] = await Promise.all([api('GET', `musteri/${id}`), api('GET', 'sayt')]), G = p.bonus.kart.gelis, dn = m.gelis % G, tam = m.gelis > 0 && dn === 0; musteriBir.m = m;
  const nov = m.gelis % G === G - 1;
  return `${bas(esc(m.ad), `${tel(m.telefon)}. ${gun(new Date(m.yaranib).toISOString().slice(0, 10))} tarixindən bazadadır. ${DA[m.dil]}${MB[m.menbe] ? `, haradan: ${MB[m.menbe]}` : ''}`, `${wa(m.telefon, mesaj.salam(m), 'w')}<button class="d" type="button" data-mdeyis="${m.id}">${ic('qelem')}Dəyiş</button>`, ['musteri', 'Müştərilər'])}
  <section class="bk"><div class="boya" aria-hidden="true">${[...Array(G)].map((_, i) => `<i class="${i < dn || tam ? 'd1' : ''}" style="--c:${BOYA[i % 7]}">${i === G - 1 ? '%' : i + 1}</i>`).join('')}</div><div><h3>${m.gelis ? `${m.gelis} dəfə gəlib` : "Hələ gəlməyib"}</h3><p>${nov ? `Növbəti gəliş bonusludur: ${esc(p.bonus.kart.hediyye)}` : tam ? 'Kart dolub, növbəti gəlişdən yenidən başlayır.' : `Bonuslu gəlişə ${G - 1 - dn} gəliş qalıb.`}</p></div></section>
  <div class="iki"><div><section class="bl"><h2>Sorğuları</h2>${m.sorgular.length ? `<ul class="sir">${m.sorgular.map((q) => sorguSetr(q, true)).join('')}</ul>` : bos('Qiymət soruşmayıb.')}<button class="d k" type="button" data-myeni="${m.id}" style="margin-top:12px">${ic('arti')}Sorğu əlavə et</button></section><section class="bl"><h2>Tədbirləri</h2>${m.siyahi.length ? `<ul class="sir">${m.siyahi.map((q) => `<li><div><b><a href="#tedbir/${q.tedbir_id}">${esc(q.tedbir)}</a></b><p>${gun(q.tarix)}, ${usaq(q)}, ${q.kod}</p></div>${halSec(q)}</li>`).join('')}</ul>` : bos('Hələ tədbirə yazılmayıb.')}</section></div>
  <div><section class="bl"><h2>Uşaqları</h2>${m.usaqlar.length ? `<ul class="sir">${m.usaqlar.map((u) => `<li><div><b>${esc(u.ad)}</b><p>${u.dogum ? `Ad günü: ${dg(u.dogum)}${/^\d{4}-\d\d$/.test(u.dogum) ? '. Təbrik üçün günü də yazın' : ''}` : 'Ad günü yazılmayıb'}</p></div></li>`).join('')}</ul>` : bos('Uşağın adı yazılmayıb.')}</section>
  <section class="bl"><h2>Qeyd</h2><p>${m.qeyd ? esc(m.qeyd) : '<span class="soft">Qeyd yoxdur.</span>'}</p><p class="soft" style="margin-top:12px">${m.reklam ? 'Yeni tədbir və endirim mesajına razıdır.' : 'Reklam mesajına razılıq verməyib, yalnız öz qeydiyyatı barədə yazın.'}</p></section>
  <section class="bl"><h2>Razılıq</h2><p>${m.raziliqlar.length ? `Saytda verib: ${gun(new Date(m.raziliqlar[0].vaxt).toISOString().slice(0, 10))}, mətn ${esc(m.raziliqlar[0].versiya)}.` : '<b>Saytda razılıq verməyib.</b>'} ${m.imza ? `İmzalı vərəq: ${gun(m.imza)}.` : 'İmzalı vərəq yoxdur, gələndə imzalatdırın.'}</p><button class="d k" type="button" data-vereq="${m.id}" style="margin-top:10px">Vərəqi çap et</button></section>
  <button class="d qr" type="button" data-msil="${m.id}">${ic('sil')}Məlumatını sil</button></div></div>`;
}

/* ---------- SAYTIN MƏZMUNU ---------- */
const SB = { teklifler: 'Təkliflər', elaqe: 'Əlaqə', huquqi: 'Hüquqi məlumat', video: 'Video', bonus: 'Bonuslar', yarisma: 'Yarışma', reyler: 'Rəylər', suallar: 'Suallar', tercume: 'Tərcümələr' }, saytCip = (b) => `<div class="cip sar" style="margin-bottom:26px">${Object.entries(SB).map(([k, t]) => `<button type="button" data-sb="${k}" aria-pressed="${k === b}">${t}</button>`).join('')}</div>`;
const reyF = (r = { ad: '', rey: '', ulduz: 5, reng: '#F2B66B', gorun: true }) => `<li data-reng="${esc(r.reng)}"><div class="f2"><label>Valideynin adı<input data-n="ad" value="${esc(r.ad)}" maxlength="60"></label><label>Ulduz<select data-n="ulduz">${[5, 4, 3, 2, 1].map((n) => `<option${n === (r.ulduz || 5) ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div><label>Rəy<textarea data-n="rey" maxlength="400">${esc(r.rey)}</textarea></label><div class="duz" style="justify-content:space-between"><label class="tik"><input type="checkbox" data-n="gorun"${r.gorun ? ' checked' : ''}>Saytda görünsün</label><button class="d k qr" type="button" data-setsil>${ic('sil')}Sil</button></div></li>`;
const tekF = (t = { ad: '', elave: '', metn: '', sekil: 'img/foto-resm.webp', gorun: true }) => `<li class="tk" data-sekil="${esc(t.sekil)}"><label class="tk-s"><img src="${esc(t.sekil)}" alt=""><span>${ic('sekil')}Şəkli dəyiş</span><input type="file" data-tks accept="image/jpeg,image/png,image/webp"></label><div class="f"><label>Adı<input data-n="ad" value="${esc(t.ad)}" maxlength="60"></label><label>Əlavə hədiyyə<input data-n="elave" value="${esc(t.elave)}" maxlength="80" placeholder="Boş qalsa, görünmür"></label><label>Qısa təsvir<textarea data-n="metn" rows="3" maxlength="300" placeholder="Uşaq nə edir? 1–2 cümlə. Təklifin öz səhifəsində və Google-da görünür.">${esc(t.metn || '')}</textarea></label><div class="duz"><label class="tik"><input type="checkbox" data-n="gorun"${t.gorun ? ' checked' : ''}>Saytda görünsün</label><button class="d k" type="button" data-yuxari>${ic('yuxari')}Yuxarı</button><button class="d k qr" type="button" data-setsil>${ic('sil')}Sil</button></div></div></li>`;
const sualF = ([s, c] = ['', '']) => `<li><label>Sual<input data-n="s" value="${esc(s)}" maxlength="160"></label><label>Cavab<textarea data-n="c" maxlength="600" placeholder="Cavab yazılana qədər sual saytda görünmür">${esc(c)}</textarea></label><div class="duz" style="justify-content:flex-end"><button class="d k" type="button" data-yuxari>${ic('yuxari')}Yuxarı</button><button class="d k qr" type="button" data-setsil>${ic('sil')}Sil</button></div></li>`;
/* TƏRCÜMƏLƏR: saytda görünən hər mətnin rusca və ingiliscəsi. Boş qalan mətn saytda azərbaycanca görünür */
async function tercumeEkran() {
  const d = await api('GET', 'tercume'), yox = d.flatMap((b) => b.metn).filter((x) => !x.ru || !x.en).length, uz = (s) => s.length > 60 || s.includes('\n'), xana = (k, x) => (uz(x.az) ? `<textarea data-d="${k}" maxlength="900" rows="3" lang="${k}">${esc(x[k])}</textarea>` : `<input data-d="${k}" maxlength="900" lang="${k}" value="${esc(x[k])}">`);
  return `<p class="soft">Tədbir, təklif və ya sual əlavə edəndə rusca və ingiliscəsini burada yazın. Boş qalan mətn həmin dildə azərbaycanca görünür.${yox ? ` <b class="gec">${yox} mətnin tərcüməsi yoxdur.</b>` : ' Hamısı tərcümə olunub.'}</p>${d.map((b) => { const y = b.metn.filter((x) => !x.ru || !x.en).length; return `<details class="ayl"${y ? ' open' : ''}><summary>${esc(b.ad)} <small>${b.metn.length}${y ? `, ${y} tərcüməsiz` : ''}</small></summary>${b.metn.map((x) => `<div class="tr" data-az="${esc(x.az)}"><p>${esc(x.az)}</p><div class="f2"><label>Rusca${xana('ru', x)}</label><label>İngiliscə${xana('en', x)}</label></div></div>`).join('')}</details>`; }).join('')}`;
}
async function saytEkran(b) {
  if (b === 'tercume') return `${bas('Saytın məzmunu', 'Saxlayanda sayt dərhal yenilənir.', `<a class="d" href="${demo ? 'ru/index.html' : '/ru/'}" ${demo ? '' : 'target="_blank" rel="noopener"'}>${ic('goz')}Rusca saytı aç</a>`)}${saytCip(b)}<form class="f dar" id="sf" data-b="tercume" novalidate autocomplete="off">${await tercumeEkran()}<div class="saxla"><button class="d a" type="submit">Saxla</button><span class="xe" role="alert"></span></div></form>`;
  if (!SB[b]) b = 'elaqe'; const p = await api('GET', 'sayt'); saytEkran.p = p; const v = p[b], B = p.bonus;
  const ic_ = { elaqe: () => `<label>WhatsApp nömrəsi<input name="whatsapp" inputmode="tel" value="${esc(tel('+' + v.whatsapp))}"><small>Saytdakı bütün WhatsApp və zəng düymələri bu nömrəyə gedir.</small></label><label>İş saatları<input name="is_saati" value="${esc(v.is_saati)}" maxlength="120" placeholder="Şənbə və bazar, 10:00–19:00"><small>Boş qalsa, "Əlaqə" səhifəsində görünmür.</small></label>`,
    huquqi: () => `<p class="soft">Bu məlumat razılıq mətninə düşür. Qanun razılıqda məlumatı kimin topladığının yazılmasını tələb edir.</p><label>Hüquqi ad və ya sahibkarın tam adı<input name="ad" value="${esc(v.ad)}" maxlength="120"></label><div class="f2"><label>VÖEN<input name="voen" inputmode="numeric" value="${esc(v.voen)}" maxlength="10"></label><label>Məlumat neçə ay saxlanır<input name="saxlama_ay" type="number" min="1" max="36" value="${v.saxlama_ay}"><small>Son gəlişdən sonra. Bitəndə özü silinir.</small></label></div><label>Ünvan<input name="unvan" value="${esc(v.unvan)}" maxlength="160"></label><label>Serverin olduğu ölkə<input name="xaric" value="${esc(v.xaric)}" maxlength="60"><small>Server Azərbaycandadırsa, boş qoyun.</small></label><div class="lb">Valideynin gördüyü mətn<ol class="rm">${p.raziliq.bendler.map((x) => `<li>${esc(x)}</li>`).join('')}</ol><small>Saxlayandan sonra yenilənir.</small></div>`,
    video: () => `<p class="soft">Ana səhifənin birinci ekranı. Telefon və kompüter üçün ayrıca video yükləyin, sayt ekrana görə özü seçir.</p>${[['tel', 'Telefon üçün, şaquli', p.video_tel, 'Şaquli, 720×1280 və ya 1080×1920.'], ['des', 'Kompüter üçün, üfüqi', p.video, 'Üfüqi, 1920×1080.']].map(([n, t, q, o]) => `<section class="bl vy"><h2>${t}</h2><video class="vid ${n}" src="${q?.fayl || (n === 'tel' ? 'video/mekan-tel.mp4' : 'video/mekan.mp4')}" poster="${q ? q.poster || '' : n === 'tel' ? 'img/poster-tel.jpg' : 'img/poster.jpg'}" controls muted playsinline preload="metadata"></video><p class="soft">${q ? 'Öz videonuz saytdadır.' : p.video || p.video_tel ? `Ayrıca video yoxdur, ${n === 'tel' ? 'kompüter' : 'telefon'} videosu oynayır: kənarları kəsilir.` : 'Hazırda müvəqqəti Yeni il videosu oynayır.'}</p><div class="duz"><label class="d a sec">${ic('arti')}${q ? 'Başqa video yüklə' : 'Video yüklə'}<input type="file" data-vf="${n}" accept="video/mp4"></label>${q ? `<button class="d qr" type="button" data-vsil="${n}">${ic('sil')}Sil</button>` : ''}</div><small class="soft">${o} MP4, 10–20 saniyə, 25 MB-a qədər. Səssiz oynayır.</small><p id="vhal-${n}" role="status"></p></section>`).join('')}<label class="tik"><input type="checkbox" id="vqeyd"${p.video_qeyd === false ? '' : ' checked'}>Videonun üstündə "Təsviri video" yazılsın</label><small class="soft">Süni intellektlə hazırlanan video üçündür. Studiyada çəkilmiş real video yükləyəndə işarəni götürün.</small>`,
    bonus: () => `<div class="f2"><label>Kartda neçə gəliş var<input name="gelis" type="number" min="3" max="7" value="${B.kart.gelis}"></label><label>Diplom üçün oyun ulduzu<input name="ulduz" type="number" min="3" max="99" value="${B.ulduz}"></label></div><label>Hədiyyə<input name="hediyye" value="${esc(B.kart.hediyye)}" maxlength="100"></label><label>Kartın izahı<input name="izah" value="${esc(B.kart.izah)}" maxlength="200"></label>${B.digerleri.map((x, i) => `<div class="f" data-b="${i}"><h3>Əlavə bonus ${i + 1}</h3><label>Adı<input data-n="ad" value="${esc(x.ad)}" maxlength="60"></label><label>İzahı<input data-n="izah" value="${esc(x.izah)}" maxlength="200"></label></div>`).join('')}<label class="tik"><input type="checkbox" name="TESDIQ"${B.TESDIQ ? ' checked' : ''}>Qaydalar təsdiqlənib, "Nümunə qaydalar" yazısını saytdan götür</label>`,
    yarisma: () => `<label>Ayın mövzusu<input name="movzu" value="${esc(v.movzu)}" maxlength="80"></label><div class="f2"><label>Son tarix<input name="son" type="date" value="${esc(v.son)}"></label><label>Mükafat<input name="mukafat" value="${esc(v.mukafat)}" maxlength="160" placeholder="Boş qalsa, görünmür"></label></div>`,
    reyler: () => `<p class="soft">Yalnız real valideynin icazə verdiyi rəyi yazın. Görünən rəy yoxdursa, bölmə ana səhifədən gizlənir.</p><ul class="res" id="res">${v.map(reyF).join('')}</ul><button class="d" type="button" data-setart="rey">${ic('arti')}Rəy əlavə et</button>`,
    teklifler: () => `<p class="soft">"Master-klasslar" səhifəsində görünür. Valideyn seçir, uşaq sayını və yeri yazıb WhatsApp-da qiymət soruşur.</p><label>Hər birinə daxildir<textarea name="daxil" rows="5">${esc(v.daxil.join('\n'))}</textarea><small>Hər sətirdə bir xidmət.</small></label><ul class="res" id="res">${v.siyahi.map(tekF).join('')}</ul><button class="d" type="button" data-setart="tek">${ic('arti')}Təklif əlavə et</button><p class="soft">Uşaq görünən şəkil üçün valideyndən yazılı icazə alın.</p>`,
    suallar: () => `<ul class="res" id="res">${v.map(sualF).join('')}</ul><button class="d" type="button" data-setart="sual">${ic('arti')}Sual əlavə et</button>` }[b]();
  return `${bas('Saytın məzmunu', 'Saxlayanda sayt dərhal yenilənir.', `<a class="d" href="${demo ? 'index.html' : '/'}" ${demo ? '' : 'target="_blank" rel="noopener"'}>${ic('goz')}Saytı aç</a>`)}${saytCip(b)}<form class="f dar" id="sf" data-b="${b}" novalidate autocomplete="off">${ic_}${b === 'video' ? '' : '<div class="saxla"><button class="d a" type="submit">Saxla</button><span class="xe" role="alert"></span></div>'}</form>`;
}
const saytYig = (f, b) => { const n = (r, k) => { const e = r.querySelector(`[data-n="${k}"]`); return e.type === 'checkbox' ? e.checked : e.value.trim(); };
  if (b === 'elaqe') { let w = deyer(f, 'whatsapp').replace(/\D/g, ''); if (w.length === 10 && w[0] === '0') w = '994' + w.slice(1); return { whatsapp: w, is_saati: deyer(f, 'is_saati') }; }
  if (b === 'huquqi') return { ad: deyer(f, 'ad'), voen: deyer(f, 'voen'), unvan: deyer(f, 'unvan'), xaric: deyer(f, 'xaric'), saxlama_ay: +deyer(f, 'saxlama_ay') };
  if (b === 'yarisma') return { movzu: deyer(f, 'movzu'), son: deyer(f, 'son'), mukafat: deyer(f, 'mukafat') };
  if (b === 'bonus') return { TESDIQ: deyer(f, 'TESDIQ'), ulduz: +deyer(f, 'ulduz'), kart: { gelis: +deyer(f, 'gelis'), hediyye: deyer(f, 'hediyye'), izah: deyer(f, 'izah') }, digerleri: all('[data-b]', f).map((r, i) => ({ ikon: saytEkran.p.bonus.digerleri[i].ikon, ad: n(r, 'ad'), izah: n(r, 'izah') })) };
  if (b === 'teklifler') return { daxil: deyer(f, 'daxil').split('\n').map((x) => x.trim()).filter(Boolean), siyahi: all('#res>li').map((r) => ({ ad: n(r, 'ad'), elave: n(r, 'elave'), metn: n(r, 'metn'), sekil: r.dataset.sekil, gorun: n(r, 'gorun') })) };
  if (b === 'reyler') return all('#res>li').map((r) => ({ ad: n(r, 'ad'), rey: n(r, 'rey'), ulduz: +n(r, 'ulduz'), reng: r.dataset.reng, gorun: n(r, 'gorun') }));
  return all('#res>li').map((r) => [n(r, 's'), n(r, 'c')]); };
async function videoYukle(inp) {
  const f = inp.files[0], n = inp.dataset.vf, h = $(`vhal-${n}`); inp.value = ''; if (!f) return; if (demo) return xeber('Sınaq səhifəsində video yüklənmir, real saytda işləyəcək.');
  if (f.type !== 'video/mp4' || f.size > 25 * 2 ** 20) return xeber(f.type !== 'video/mp4' ? 'MP4 video seçin.' : `Video ${Math.ceil(f.size / 2 ** 20)} MB-dır, 25 MB-dan böyük olmaz. Qısaldıb yenidən seçin.`, true);
  all('[data-vf]').forEach((x) => { x.disabled = true; }); h.textContent = 'Yoxlanılır…'; const u = URL.createObjectURL(f);
  try { // əvvəl burada açılır: açılmayan və ya tərs nisbətli video sayta düşməsin
    const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = u; v.load();
    await new Promise((ok, no) => { const x = () => no(new Error('Bu video brauzerdə açılmır. Onu H.264 formatlı MP4 kimi saxlayıb yenidən seçin.')); v.onloadeddata = () => { v.currentTime = .1; }; v.onseeked = ok; v.onerror = x; setTimeout(x, 20000); });
    const w = v.videoWidth, y = v.videoHeight; if (!w) throw new Error('Bu video brauzerdə açılmır. Onu H.264 formatlı MP4 kimi saxlayıb yenidən seçin.');
    if (n === 'des' ? w <= y : w >= y) throw new Error(n === 'des' ? `Bu video şaqulidir (${w}×${y}). Kompüter üçün üfüqi video lazımdır.` : `Bu video üfüqidir (${w}×${y}). Telefon üçün şaquli video lazımdır.`);
    if (n === 'des' && w < 1600 && !await sorus('Videonun ölçüsü kiçikdir', `${w}×${y}: böyük ekranda yumşaq görünəcək. 1920×1080 tövsiyə olunur.`, 'Yenə də yüklə')) return;
    const c = document.createElement('canvas'); c.width = w; c.height = y; c.getContext('2d').drawImage(v, 0, 0); const k = await new Promise((r) => c.toBlob(r, 'image/jpeg', .85)); // ilk kadr video açılana qədər görünür
    h.textContent = 'Yüklənir, səhifəni bağlamayın…'; await api('POST', `video/${n}`, f); await api('POST', `poster/${n}`, k); xeber('Video saytdadır.');
  } catch (e) { xeber(e?.message || 'Video yüklənmədi.', true); } finally { URL.revokeObjectURL(u); goster(); }
}

/* ---------- PƏNCƏRƏLƏR ---------- */
const HAZIR = [['img/pizza.webp', 'img/ev-metbex.webp'], ['img/gil.webp', 'img/foto-gil.webp'], ['img/resm.webp', 'img/foto-resm.webp'], ['img/pecenye.webp', 'img/donut.webp'], ['img/foto-elm.webp', 'img/foto-elm.webp'], ['img/foto-oyun.webp', 'img/foto-oyun.webp']], RENG = ['#FBB427', '#F98A6E', '#E458A8', '#B79CF0', '#78CAB4', '#7FB9EA'];
async function sekilYukle(f) {
  if (!demo) return api('POST', 'sekil', f);
  const b = await createImageBitmap(f), k = Math.min(1, 900 / b.width), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); const u = c.toDataURL('image/webp', .75); return { sekil: u, boyuk: u };
}
async function tedbirPen(id, suret) {
  const e = id ? await api('GET', `tedbir/${id}`) : { ad: '', tarix: '', saat: '', yas_min: 5, yas_max: 10, qiymet: '', ev: 'metbex', sekil: HAZIR[0][0], boyuk: HAZIR[0][1], reng: RENG[0], metn: '', yer: 10, hal: 'aciq' }, t = suret ? { ...e, tarix: '', hal: 'aciq' } : e, yeni = !id || suret;
  let S = { sekil: t.sekil, boyuk: t.boyuk, reng: t.reng }; const ek = HAZIR.some((h) => h[0] === t.sekil) ? [] : [[t.sekil, t.boyuk]];
  const sk = () => `${[...ek, ...HAZIR].map(([a, b]) => `<button type="button" data-s="${esc(a)}" data-b="${esc(b)}" aria-pressed="${a === S.sekil}" aria-label="Hazır şəkil"><img src="${esc(a)}" alt=""></button>`).join('')}<label>${ic('sekil')}Yüklə<input type="file" accept="image/jpeg,image/png,image/webp" id="tsek"></label>`;
  const f = penAc(suret ? 'Başqa günə surət' : id ? 'Tədbiri dəyiş' : 'Yeni tədbir', `<div class="ed"><div class="f">
    <label>Adı<input name="ad" value="${esc(t.ad)}" maxlength="80" placeholder="Mini Pizza Masterklası"></label>
    <div class="f3"><label>Tarix<input name="tarix" type="date" value="${esc(t.tarix)}"></label><label>Saat<input name="saat" type="time" value="${esc(t.saat)}"></label><label>Qiymət, AZN<input name="qiymet" type="number" inputmode="decimal" min="0" step="0.5" value="${esc(t.qiymet)}"></label></div>
    <div class="f3"><label>Neçə yaşdan<input name="yas_min" type="number" inputmode="numeric" min="1" max="17" value="${t.yas_min}"></label><label>Neçə yaşa<input name="yas_max" type="number" inputmode="numeric" min="1" max="17" value="${t.yas_max}"></label><label>Yer sayı<input name="yer" type="number" inputmode="numeric" min="1" value="${esc(t.yer)}" placeholder="Limitsiz"></label></div>
    <div class="f2"><label>Növü<select name="ev">${Object.entries(EV).map(([k, v]) => `<option value="${k}"${k === t.ev ? ' selected' : ''}>${v}</option>`).join('')}</select></label><label>Saytda<select name="hal">${Object.entries({ aciq: 'Görünsün', qaralama: 'Hələ gizli qalsın', ...(t.hal === 'legv' ? { legv: 'Ləğv olunub' } : {}) }).map(([k, v]) => `<option value="${k}"${k === t.hal ? ' selected' : ''}>${v}</option>`).join('')}</select></label></div>
    <label>Qısa təsvir<textarea name="metn" maxlength="300" placeholder="Uşaq nə edəcək? Bir cümlə kifayətdir.">${esc(t.metn)}</textarea></label>
    <div class="lb">Şəkil<div class="sk" id="sk">${sk()}</div><small>Uşaq görünən şəkil üçün valideyndən yazılı icazə alın.</small></div>
    <div class="lb">Tarix nişanının rəngi<div class="rn" id="rn">${RENG.map((c, i) => `<button type="button" data-c="${c}" style="--c:${c}" aria-pressed="${c === S.reng}" aria-label="Rəng ${i + 1}"></button>`).join('')}</div></div>
  </div><div class="on"><p>Saytda belə görünəcək</p><div class="kart" id="onk"></div></div></div>`, yeni ? 'Yarat' : 'Saxla', async (f) => {
    const v = { ...S, yer: deyer(f, 'yer') === '' ? null : +deyer(f, 'yer') }; for (const n of ['ad', 'tarix', 'saat', 'ev', 'hal', 'metn']) v[n] = deyer(f, n); for (const n of ['yas_min', 'yas_max']) v[n] = +deyer(f, n);
    const xx = (m, s) => { throw Object.assign(new Error(m), { sahe: s }); }; if (!v.ad) xx('Adı yazın.', 'ad'); if (!v.tarix) xx('Tarixi seçin.', 'tarix'); if (deyer(f, 'qiymet') === '') xx('Qiyməti yazın. Pulsuzdursa, 0 yazın.', 'qiymet'); v.qiymet = +deyer(f, 'qiymet'); if (v.yas_min > v.yas_max) xx('Son yaş ilk yaşdan kiçik ola bilməz.', 'yas_max');
    const r = await api(yeni ? 'POST' : 'PUT', `tedbir${yeni ? '' : `/${id}`}`, v); xeber(v.hal === 'aciq' ? 'Saxlandı, saytda görünür.' : 'Saxlandı.'); location.hash === `#tedbir/${r.id}` ? goster() : (location.hash = `#tedbir/${r.id}`);
  }, { gen: true });
  const on = () => { const d = deyer(f, 'tarix'); $('onk').innerHTML = `<img src="${esc(S.sekil)}" alt=""><span class="tr" style="--c:${esc(S.reng)}">${ic('cal')}${d ? `${+d.slice(8)} ${AY[d.slice(5, 7) - 1][0].toLocaleUpperCase('az')}${AY[d.slice(5, 7) - 1].slice(1)}` : 'Tarix'}</span><div><h3>${esc(deyer(f, 'ad') || 'Tədbirin adı')}</h3><ul><li>${ic('yas')}${esc(deyer(f, 'yas_min'))}–${esc(deyer(f, 'yas_max'))} yaş</li><li>${ic('qiymet')}${esc(deyer(f, 'qiymet') || '0')} AZN</li></ul></div>`; };
  f.addEventListener('input', on); on();
  $('rn').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; S.reng = b.dataset.c; kirli = true; all('#rn button').forEach((x) => x.setAttribute('aria-pressed', x === b)); on(); };
  $('sk').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; S.sekil = b.dataset.s; S.boyuk = b.dataset.b; kirli = true; all('#sk button').forEach((x) => x.setAttribute('aria-pressed', x === b)); on(); };
  $('sk').onchange = (e) => { const i = e.target; if (!i.files?.[0]) return; const g = f.querySelector('.pf .a'); isle(async () => { xeber('Şəkil yüklənir…'); const r = await sekilYukle(i.files[0]); ek.unshift([r.sekil, r.boyuk]); Object.assign(S, r); $('sk').innerHTML = sk(); on(); xeber('Şəkil hazırdır.'); }, g); };
}
async function elavePen(tid) {
  const g = bugun(), d = (await api('GET', 'tedbir')).filter((t) => t.hal !== 'legv' && (t.tarix >= g || t.id === +tid)), acar = uuid();
  if (!d.length) return xeber('Əvvəl tədbir yaradın.', true);
  penAc('Uşaq yaz', `<div class="f"><p class="soft">Zənglə və ya Instagram-da yazılanlar üçün. Razılıq vərəqini gələndə imzalatdırın.</p><label>Tədbir<select name="tedbir_id">${d.map((t) => `<option value="${t.id}"${t.id === +tid ? ' selected' : ''}>${esc(t.ad)}, ${gun(t.tarix)}${t.yer != null ? ` (${Math.max(0, t.yer - t.dolu)} yer)` : ''}</option>`).join('')}</select></label><label>Valideynin adı<input name="ad" maxlength="80"></label><label>WhatsApp nömrəsi<input name="telefon" type="tel" inputmode="tel" placeholder="055 123 45 67"></label><div class="f2"><label>Uşağın yaşı<input name="yas" type="number" inputmode="numeric" min="1" max="17"></label><label>Uşaq sayı<input name="say" type="number" inputmode="numeric" min="1" max="30" value="1"></label></div><label>Qeyd<input name="qeyd" maxlength="500"></label></div>`, 'Yaz', async (f) => {
    const v = { acar, tedbir_id: +deyer(f, 'tedbir_id') }; for (const n of ['ad', 'telefon', 'yas', 'say', 'qeyd']) v[n] = deyer(f, n); if (v.ad.length < 2) throw Object.assign(new Error('Adı yazın.'), { sahe: 'ad' }); if (!(+v.say >= 1)) throw Object.assign(new Error('Uşaq sayını yazın.'), { sahe: 'say' });
    const r = await api('POST', 'qeydiyyat', v); xeber(r.hal === 'gozleme' ? 'Yer yoxdur, gözləmə siyahısına yazıldı.' : 'Yazıldı.'); goster();
  });
}
/* Yeni müştəri və ya bazadakına yeni sorğu. Nömrə bazada varsa, ikinci müştəri yaranmır */
function myeniPen(id) {
  const m = id && musteriBir.m?.id === +id ? musteriBir.m : null, sg = m || location.hash === '#sorgu', acar = uuid();
  penAc(sg ? 'Sorğu əlavə et' : 'Müştəri əlavə et', `<div class="f">${m ? `<p>${esc(m.ad)}, ${tel(m.telefon)}</p>` : `<p class="soft">WhatsApp, Instagram və ya zənglə yazanlar üçün. Razılıq vərəqini gələndə imzalatdırın.</p><div class="f2"><label>Adı<input name="ad" maxlength="80"></label><label>Nömrəsi<input name="telefon" type="tel" inputmode="tel" placeholder="055 123 45 67"></label></div>`}${m ? '' : `<div class="f2"><label>Yazışma dili<select name="dil">${Object.entries(DA).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>`}<label>Haradan yazıb<select name="menbe">${Object.entries(MB).filter(([k]) => k !== 'sayt').map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>${m ? '' : '</div>'}<div class="f2"><label>Nə istəyir${sg ? '' : ' (istəyə bağlı)'}<input name="movzu" maxlength="300" placeholder="məsələn, Bento tort, ad günü"></label><label>Uşaq sayı<input name="say" type="number" inputmode="numeric" min="1" max="500"></label></div>${m ? '' : `<label>Qeyd<input name="qeyd" maxlength="1000"></label><label class="tik"><input type="checkbox" name="reklam">Yeni tədbir və endirim mesajına özü razılıq verib</label>`}</div>`, 'Əlavə et', async (f) => {
    const v = { acar, menbe: deyer(f, 'menbe'), movzu: deyer(f, 'movzu'), say: deyer(f, 'say'), ...(m ? { ad: m.ad, telefon: m.telefon, qeyd: '', reklam: false, dil: m.dil } : { ad: deyer(f, 'ad'), telefon: deyer(f, 'telefon'), qeyd: deyer(f, 'qeyd'), reklam: deyer(f, 'reklam'), dil: deyer(f, 'dil') }) };
    if (v.ad.length < 2) throw Object.assign(new Error('Adı yazın.'), { sahe: 'ad' }); if (sg && !v.movzu) throw Object.assign(new Error('Nə istədiyini yazın.'), { sahe: 'movzu' });
    const r = await api('POST', 'musteri', v); xeber(r.kohne && !m ? `Bu nömrə bazada var idi${v.movzu ? ', sorğu ona yazıldı' : ''}.` : v.movzu ? 'Sorğu yazıldı.' : 'Müştəri əlavə olundu.'); if (sg || location.hash === `#musteri/${r.id}`) goster(); else location.hash = `#musteri/${r.id}`;
  });
}
function sorguPen(id) {
  const q = sorguSetr.m.get(+id), f = penAc(`${q.ad}: sorğu`, `<div class="f"><label>Nə istəyir<textarea name="movzu" maxlength="4000">${esc(q.movzu)}</textarea></label><div class="f2"><label>Qiymət, AZN<input type="number" inputmode="decimal" name="qiymet" min="0" step="any" value="${esc(q.qiymet)}"></label><label>Uşaq sayı<input type="number" inputmode="numeric" name="say" min="1" max="500" value="${esc(q.say)}"></label><label>Yer<input name="yer" maxlength="80" value="${esc(q.yer)}"></label><label>Razılaşdırılan gün<input type="date" name="tarix" value="${esc(q.tarix)}"></label></div><label>Mərhələ<select name="hal">${Object.entries(SH).map(([k, v]) => `<option value="${k}"${k === q.hal ? ' selected' : ''}>${v}</option>`).join('')}</select></label><label>Qeyd<textarea name="qeyd" maxlength="1000">${esc(q.qeyd)}</textarea></label></div>`, 'Saxla', async (f) => {
    await api('PUT', `sorgu/${q.id}`, Object.fromEntries(['movzu', 'qiymet', 'say', 'yer', 'tarix', 'hal', 'qeyd'].map((k) => [k, deyer(f, k)]))); xeber(deyer(f, 'hal') === 'qiymet' && q.hal === 'yeni' ? 'Saxlandı. İndi "Qiyməti göndər" düyməsini basın.' : 'Saxlandı.'); goster();
  }, { sol: `<button class="d qr" type="button" id="ssil">${ic('sil')}Sil</button>` });
  /* Qiymət yazılanda mərhələ özü keçir */
  f.elements.qiymet.addEventListener('input', () => { const h = f.elements.hal; if (q.hal === 'yeni') h.value = f.elements.qiymet.value ? 'qiymet' : 'yeni'; });
  $('ssil').onclick = async () => { if (await sorus('Sorğu silinsin?', 'Müştəri bazada qalacaq, yalnız bu sorğu silinəcək.', 'Sil')) isle(async () => { await api('DELETE', `sorgu/${q.id}`); kirli = false; pen.close(); xeber('Sorğu silindi.'); goster(); }); };
}
const metnPen = () => penAc('Təbrik mətni', `<div class="f"><label>Mesaj<textarea name="metn" maxlength="600" rows="7">${esc(E.adgunu.metn)}</textarea><small>{uşaq} yerinə uşağın, {valideyn} yerinə valideynin adı özü yazılır. Rusca və ingiliscəsi: Saytın məzmunu → Tərcümələr. Göndərməyi WhatsApp-da siz basırsınız.</small></label></div>`, 'Saxla', async (f) => { await api('PUT', 'sayt/tebrik', { metn: deyer(f, 'metn') }); xeber('Saxlandı.'); goster(); });
function agPen(id) {
  const a = E.adgunu.d.find((x) => x.id === +id);
  penAc(`${a.ad}: ad günü`, `<div class="f"><label>Vəziyyət<select name="hal">${Object.entries(AH).map(([k, v]) => `<option value="${k}"${k === a.hal ? ' selected' : ''}>${v}</option>`).join('')}</select></label><div class="f2"><label>Tarix<input type="date" name="tarix" value="${esc(a.tarix)}"></label><label>Saat<input type="time" name="saat" value="${esc(a.saat)}"></label><label>Uşaq sayı<input type="number" name="say" min="1" value="${esc(a.say)}"></label><label>Qiymət, AZN<input type="number" name="qiymet" min="0" value="${esc(a.qiymet)}"></label></div><label>Qeyd<textarea name="qeyd" maxlength="1000">${esc(a.qeyd)}</textarea></label></div>`, 'Saxla', async (f) => { const r = (n) => (deyer(f, n) === '' ? null : +deyer(f, n)); await api('PUT', `adgunu/${id}`, { hal: deyer(f, 'hal'), tarix: deyer(f, 'tarix') || null, saat: deyer(f, 'saat'), say: r('say'), qiymet: r('qiymet'), qeyd: deyer(f, 'qeyd') }); xeber('Saxlandı.'); goster(); });
}
const dogumYig = (g, a, il) => { if (!g && !a && !il) return ''; if (!a || (!g && !il)) throw new Error('Ad gününün gününü və ayını seçin.'); if (il && !/^(19|20)\d\d$/.test(il)) throw new Error('İli 2019 kimi yazın və ya boş qoyun.'); if (g && +g > new Date(Date.UTC(+il || 2024, +a, 0)).getUTCDate()) throw new Error('Bu ayda belə gün yoxdur.'); return [il, a, g].filter(Boolean).join('-'); };
function musteriPen() {
  const secim = (n, ad, L, v) => `<label>${ad}<select data-u="${n}"><option value="">–</option>${L.map(([k, t]) => `<option value="${k}"${k === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`, iki = (i) => String(i + 1).padStart(2, 0);
  const ag = (d) => { const p = String(d || '').split('-'), [il, ay, g] = p.length === 3 ? p : p[0].length === 4 ? [p[0], p[1], ''] : ['', p[0], p[1]]; return secim('gun', 'Gün', [...Array(31)].map((_, i) => [iki(i), i + 1]), g) + secim('ay', 'Ay', AY.map((a, i) => [iki(i), a]), ay) + `<label>İl<input data-u="il" inputmode="numeric" maxlength="4" value="${esc(il)}"></label>`; };
  const m = musteriBir.m, st = (u = { ad: '', dogum: '' }) => `<div><label>Uşağın adı<input data-u="ad" value="${esc(u.ad)}" maxlength="60"></label>${ag(u.dogum)}<button class="x" type="button" data-usil aria-label="Uşağı sil">${ic('x')}</button></div>`;
  const f = penAc('Müştərini dəyiş', `<div class="f"><div class="f2"><label>Valideynin adı<input name="ad" value="${esc(m.ad)}" maxlength="80"></label><label>Nömrə<input name="telefon" type="tel" value="${esc(tel(m.telefon))}"></label></div><div class="lb">Uşaqları<div class="us" id="us">${m.usaqlar.map(st).join('')}</div><button class="d k" type="button" id="uart" style="justify-self:start">${ic('arti')}Uşaq əlavə et</button><small>Gün və ay yazılsa, ad günündə "Bu gün" ekranında təbrik düyməsi çıxır. İl istəyə bağlıdır.</small></div><label>Qeyd<textarea name="qeyd" maxlength="1000">${esc(m.qeyd)}</textarea></label><label>Yazışma dili<select name="dil">${Object.entries(DA).map(([k, v]) => `<option value="${k}"${k === m.dil ? ' selected' : ''}>${v}</option>`).join('')}</select></label><label class="tik"><input type="checkbox" name="reklam"${m.reklam ? ' checked' : ''}>Yeni tədbir və endirim mesajına razıdır</label><label>Razılıq vərəqi nə vaxt imzalanıb<input type="date" name="imza" value="${esc(m.imza)}"><small>Sağlamlıq və allergiya barədə bu panelə yazmayın: qanunda xüsusi kateqoriyadır.</small></label></div>`, 'Saxla', async (f) => {
    const usaqlar = all('#us>div').map((r) => ({ ad: r.querySelector('[data-u=ad]').value.trim(), dogum: dogumYig(...['gun', 'ay', 'il'].map((k) => r.querySelector(`[data-u=${k}]`).value.trim())) })).filter((u) => u.ad || u.dogum); if (usaqlar.some((u) => !u.ad)) throw new Error('Uşağın adını yazın.');
    await api('PUT', `musteri/${m.id}`, { ad: deyer(f, 'ad'), telefon: deyer(f, 'telefon'), qeyd: deyer(f, 'qeyd'), reklam: deyer(f, 'reklam'), dil: deyer(f, 'dil'), imza: deyer(f, 'imza') || null, usaqlar }); xeber('Saxlandı.'); goster();
  });
  f.addEventListener('click', (e) => { if (e.target.closest('#uart')) { $('us').insertAdjacentHTML('beforeend', st()); kirli = true; $('us').lastElementChild.querySelector('input').focus(); } const s = e.target.closest('[data-usil]'); if (s) { s.parentElement.remove(); kirli = true; } });
}
const PM = 'Ən azı 12 simvol. Başqa yerdə işlətmədiyiniz parol seçin.';
const parolPen = () => penAc('Parolu dəyiş', `<div class="f"><label>Hazırkı parol<input name="kohne" type="password" autocomplete="current-password"></label><label>Yeni parol<input name="parol" type="password" autocomplete="new-password"><small>${PM}</small></label></div>`, 'Dəyiş', async (f) => { await api('POST', 'parol', { kohne: f.elements.kohne.value, parol: f.elements.parol.value }); xeber('Parol dəyişdi.'); });
/* QR, açar və 6 rəqəmli kod: həm ilk quraşdırmada, həm telefon dəyişəndə */
const qrHisse = (d) => `<p>Telefonda Google Authenticator və ya iPhone-un "Parollar" tətbiqini açın, bu şəkli skan edin.</p><div class="qr">${d.qr}</div><p class="soft">Bu telefondasınızsa: <a href="${esc(d.link)}">tətbiqdə aç</a> və ya açarı əl ilə yazın:<br><code>${d.gizli.match(/.{4}/g).join(' ')}</code></p><label>Tətbiqdəki 6 rəqəmli kod<input name="kod" inputmode="numeric" autocomplete="one-time-code" maxlength="7"></label>`;
const kodlar = (e) => `<p>Bu kodları telefondan kənarda, kağızda və ya parol tətbiqində saxlayın. Telefon itsə, hər kod bir dəfə girişə imkan verir. <b>Bir daha göstərilmir.</b></p><ol class="ek">${e.map((k) => `<li><code>${k}</code></li>`).join('')}</ol>`;
const kodlarPen = (e) => { penAc('Ehtiyat kodlar', kodlar(e), 'Yazıb saxladım', async () => {}); kirli = true; };
const telefonPen = () => penAc('Kod tətbiqini yenidən qur', '<div class="f"><p class="soft">Köhnə telefondakı kod və köhnə ehtiyat kodlar işləməyəcək.</p><label>Parolunuz<input name="kohne" type="password" autocomplete="current-password"></label></div>', 'Davam et', async (f) => {
  const kohne = f.elements.kohne.value, d = await api('POST', 'telefon', { kohne });
  setTimeout(() => penAc('Tətbiqi qoşun', `<div class="f">${qrHisse(d)}</div>`, 'Təsdiqlə', async (g) => { const r = await api('POST', 'telefon', { kohne, gizli: d.gizli, kod: deyer(g, 'kod') }); goster(); setTimeout(() => kodlarPen(r.ehtiyat)); }));
});
/* Gələndə imzalanan kağız razılıq */
async function vereq(id) {
  const [m, p] = await Promise.all([api('GET', `musteri/${id}`), api('GET', 'sayt')]);
  $('vereq').innerHTML = `<img src="img/loqo.webp" alt="" style="display:block;width:92px;margin:0 auto 10px"><h1>Fərdi məlumatların toplanmasına və işlənməsinə razılıq</h1><p>Mən, <b>${esc(m.ad)}</b>, tel. ${tel(m.telefon)}, uşaq: <b>${esc(m.usaqlar.map((u) => u.ad).join(', ')) || '______________________'}</b>, aşağıdakı şərtlərlə razıyam:</p><ol>${p.raziliq.bendler.map((x) => `<li>${esc(x)}</li>`).join('')}</ol><p>Yeni tədbir və endirim barədə mesaj almaq istəyirəm: ☐ bəli ☐ xeyr</p><p class="im"><span>Soyad, ad, ata adı: ______________________________</span><span>Tarix: ____ / ____ / ________</span><span>İmza: __________________</span></p>`; await $('vereq').querySelector('img').decode().catch(() => {}); print();
}

/* ---------- SİYAHI VƏ AXTARIŞ ---------- */
let sh = '';
async function siyahi(ek) {
  const n = ++siyahi.n, a = encodeURIComponent($('axtar').value.trim()), d = await api('GET', ek !== 'yazilan' ? `${ek}?axtar=${a}` : `qeydiyyat?hal=${sh}&axtar=${a}`); if (n !== siyahi.n || !$('siy')) return;
  if (ek === 'sorgu') {
    const aciq = (q) => ['yeni', 'qiymet', 'razi'].includes(q.hal), L = d.filter((q) => (sh ? q.hal === sh : aciq(q))); all('#cip button').forEach((b) => { const k = b.dataset.h, s = d.filter((q) => (k ? q.hal === k : aciq(q))).length; b.textContent = `${k ? SH[k] : 'Açıq'}${s ? ` ${s}` : ''}`; });
    $('siy').innerHTML = L.length ? `<ul class="sir">${L.map((q) => sorguSetr(q)).join('')}</ul>` : bos(a ? 'Uyğun nəticə yoxdur.' : sh ? 'Bu mərhələdə sorğu yoxdur.' : 'Açıq sorğu yoxdur. Saytda "Qiymət soruş" basanlar bura düşəcək.'); return;
  }
  $('siy').innerHTML = !d.length ? bos(a || sh ? 'Uyğun nəticə yoxdur.' : ek === 'musteri' ? 'Hələ müştəri yoxdur. İlk qeydiyyatla birlikdə bura düşəcək.' : 'Hələ qeydiyyat yoxdur.') : ek === 'musteri'
    ? `<ul class="sir">${d.map((m) => `<li><div><b><a href="#musteri/${m.id}">${esc(m.ad)}</a></b> <span class="soft">${tel(m.telefon)}</span><p>${m.usaqlar.length ? `Uşaqları: ${esc(m.usaqlar.map((u) => u.ad).join(', '))}. ` : ''}${m.gelis ? `${m.gelis} dəfə gəlib` : 'Hələ gəlməyib'}</p></div><div class="duz">${m.sorgu ? hal(m.sorgu, SH) : ''}${wa(m.telefon, mesaj.salam(m))}<a class="d k" href="#musteri/${m.id}">Aç</a></div></li>`).join('')}</ul>`
    : `<ul class="sir">${d.map((q) => `<li><div><b><a href="#musteri/${q.musteri_id}">${esc(q.ad)}</a></b> <span class="soft">${tel(q.telefon)}</span><p><a href="#tedbir/${q.tedbir_id}">${esc(q.tedbir)}</a>, ${gun(q.tarix)}. ${usaq(q)}. ${q.kod}, ${evvel(q.yaranib)}${q.menbe === 'panel' ? ', əl ilə' : ''}</p></div><div class="duz">${halSec(q)}${wa(q.telefon, q.hal === 'gozleme' ? mesaj.gozleme(q) : ['yeni', 'tesdiq'].includes(q.hal) ? mesaj.tesdiq(q) : mesaj.salam(q))}</div></li>`).join('')}</ul>`;
}
siyahi.n = 0;

/* ---------- HADİSƏLƏR ---------- */
const halYaz = (id, h) => api('PATCH', `qeydiyyat/${id}`, { hal: h });
$('esas').addEventListener('click', async (e) => {
  const b = e.target.closest('button,[data-tesdiq],[data-csv],[data-teb]'); if (!b) return; const d = b.dataset;
  if ('csv' in d && demo) { e.preventDefault(); return xeber('Sınaqda fayl yüklənmir. Real paneldə Excel-də açılan siyahı yüklənəcək.'); }
  if ('csv' in d) { e.preventDefault(); return isle(async () => { const u = URL.createObjectURL(await api('GET', d.csv)), l = document.createElement('a'); l.href = u; l.download = `${d.csv.slice(4)}.csv`; l.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); }, b); }
  if (d.tesdiq) return isle(async () => { await halYaz(d.tesdiq, 'tesdiq'); xeber('Təsdiqləndi.'); goster(); }, b.matches('button') ? b : null);
  if (d.teb) return isle(async () => { await api('POST', 'tebrik', { musteri_id: +d.teb, usaq: d.u, il: +d.il, edilib: !('geri' in d) }); goster(); }, b.matches('button') ? b : null);
  if ('myeni' in d) return myeniPen(d.myeni); if (d.sdeyis) return sorguPen(d.sdeyis); if ('tmetn' in d) return metnPen();
  if (d.vsil) { if (await sorus('Video silinsin?', 'Yerində o biri videonuz, o da yoxdursa, müvəqqəti Yeni il videosu oynayacaq.', 'Sil')) isle(async () => { await api('DELETE', `video/${d.vsil}`); xeber('Silindi.'); goster(); }); return; }
  if (d.gel) return isle(async () => { const h = b.getAttribute('aria-pressed') === 'true' ? 'tesdiq' : d.v; await halYaz(d.gel, h); goster(); }, b);
  if ('elave' in d) return isle(() => elavePen(d.elave), b);
  if ('tedbir' in d) return isle(() => tedbirPen(+d.tedbir), b);
  if (d.suret) return isle(() => tedbirPen(+d.suret, true), b);
  if (d.tlegv) { const t = tedbirBir.t; if (await sorus('Tədbir ləğv edilsin?', `"${t.ad}" saytdan çıxacaq. Yazılan valideynlərə özünüz xəbər verməlisiniz, hazır mesaj siyahıda olacaq.`, 'Ləğv et')) isle(async () => { const { siyahi: _, dolu, id, numune, gozleme, geldi, ...v } = t; await api('PUT', `tedbir/${t.id}`, { ...v, hal: 'legv' }); goster(); }); return; }
  if (d.tsil) { if (await sorus('Tədbir silinsin?', 'Bu əməliyyatı geri qaytarmaq olmur.', 'Sil')) isle(async () => { await api('DELETE', `tedbir/${d.tsil}`); xeber('Silindi.'); location.hash = '#tedbir'; }); return; }
  if (d.msil) { if (await sorus('Müştərinin məlumatı silinsin?', 'Ad, nömrə, uşaqlar və qeyd bazadan silinəcək. Bunu geri qaytarmaq olmur.', 'Sil')) isle(async () => { await api('DELETE', `musteri/${d.msil}`); xeber('Məlumat silindi.'); location.hash = '#musteri'; }); return; }
  if (d.mdeyis) return musteriPen(); if (d.ag) return agPen(d.ag); if ('telefon' in d) return telefonPen(); if ('parol' in d) return parolPen(); if (d.vereq) return demo ? xeber('Sınaqda çap açılmır. Real paneldə imza üçün vərəq çap olunur.') : isle(() => vereq(d.vereq), b);
  if ('basqa' in d) return isle(async () => { await api('POST', 'basqacihazlar'); xeber('Başqa cihazlardan çıxıldı.'); goster(); }, b);
  if (d.dovr) { location.hash = `#statistika/${d.dovr}`; return; }
  if ('ip' in d) { $('qr-i').textContent = d.ip; return; }
  if ('qov' in d) return isle(() => qovluqPen(+d.qov), b);
  if (d.fuz) return isle(async () => { await api('POST', `foto/${d.fuz}/uz`); goster(); }, b);
  if (d.fsil) { if (await sorus('Foto silinsin?', 'Saytdan və bazadan silinəcək. Bunu geri qaytarmaq olmur.', 'Sil')) isle(async () => { await api('DELETE', `foto/${d.fsil}`); xeber('Foto silindi.'); goster(); }); return; }
  if (d.qsil) { const q = qovluqBir.q; if (await sorus('Qovluq silinsin?', `"${q.ad}" və içindəki ${q.foto.length} foto saytdan və bazadan silinəcək. Bunu geri qaytarmaq olmur.`, 'Sil')) isle(async () => { await api('DELETE', `qalereya/${d.qsil}`); xeber('Qovluq silindi.'); location.hash = '#qalereya'; }); return; }
  if (d.sb) { location.hash = `#sayt/${d.sb}`; return; }
  if ('setsil' in d) { b.closest('li').remove(); return; }
  if ('yuxari' in d) { const l = b.closest('li'); l.previousElementSibling?.before(l); b.focus(); return; }
  if (d.setart) { $('res').insertAdjacentHTML('beforeend', ({ rey: reyF, sual: sualF, tek: tekF })[d.setart]()); $('res').lastElementChild.querySelector('input:not([type=file])').focus(); return; }
  if (d.h !== undefined) { sh = d.h; all('#cip button').forEach((x) => x.setAttribute('aria-pressed', x === b)); isle(() => siyahi(location.hash.slice(1))); }
});
$('esas').addEventListener('change', (e) => {
  const s = e.target; if (s.dataset.hal) isle(async () => { try { await halYaz(s.dataset.hal, s.value); xeber(`${HAL[s.value]}: saxlandı.`); } finally { goster(); } }); if (s.dataset.sh) isle(async () => { try { await api('PATCH', `sorgu/${s.dataset.sh}`, { hal: s.value }); xeber(`${SH[s.value]}: saxlandı.`); } finally { goster(); } }); if (s.dataset.vf) videoYukle(s); if (s.id === 'vqeyd') isle(async () => { try { await api('PUT', 'video', { qeyd: s.checked }); xeber('Saxlandı.'); } finally { goster(); } });
  if ('tks' in s.dataset && s.files[0]) { const l = s.closest('li'), f = s.files[0]; s.value = ''; isle(async () => { xeber('Şəkil yüklənir…'); const r = await sekilYukle(f); l.dataset.sekil = r.sekil; l.querySelector('img').src = r.sekil; xeber('Şəkil hazırdır. "Saxla" düyməsini basın.'); }); }
  if (s.id === 'icz') { $('ftos').disabled = !s.checked; $('fhal').textContent = s.checked ? 'Bir neçə fotonu birdən seçə bilərsiniz.' : 'İcazəni işarələyin, sonra bir neçə fotonu birdən seçin.'; } if (s.id === 'ftos') { const L = [...s.files]; s.value = ''; if (L.length) isle(() => fotoYukle(L)); }
});
/* Fotoları qovluqdan sürüşdürüb atmaq olur; başqa yerə düşən fayl səhifəni açıb əvəz etmir */
for (const h of ['dragover', 'drop']) document.addEventListener(h, (e) => { if (!e.dataTransfer?.types.includes('Files')) return; const y = e.target.closest?.('#yuk'); if (y || h === 'drop' || !e.target.closest?.('[type=file]')) e.preventDefault(); $('yuk')?.classList.toggle('uste', h === 'dragover' && !!y); if (h === 'drop' && y) isle(() => fotoYukle(e.dataTransfer.files)); });
addEventListener('beforeunload', (e) => { if (fotoYukle.ged) e.preventDefault(); });
for (const h of ['pointerover', 'focusin']) $('esas').addEventListener(h, (e) => { const b = e.target.closest?.('[data-ip]'); if (!b) return; $('qr-i').textContent = b.dataset.ip; all('.qr-b .sc').forEach((x) => x.classList.remove('sc')); b.classList.add('sc'); });
let at; $('esas').addEventListener('input', (e) => { if (e.target.id === 'axtar') { clearTimeout(at); at = setTimeout(() => isle(() => siyahi(location.hash.slice(1))), 250); } const x = $('sf')?.querySelector('.xe'); if (x) x.textContent = ''; });
$('esas').addEventListener('submit', async (e) => {
  e.preventDefault(); const f = e.target, b = f.dataset.b, d = f.querySelector('.saxla .d'); if (!d || d.disabled) return; d.disabled = true;
  try { if (b === 'tercume') await api('PUT', 'tercume', all('.tr', f).map((r) => ({ az: r.dataset.az, ru: r.querySelector('[data-d=ru]').value.trim(), en: r.querySelector('[data-d=en]').value.trim() }))); else await api('PUT', `sayt/${b}`, saytYig(f, b)); xeber('Saxlandı, sayt yeniləndi.'); if (b === 'huquqi' || b === 'tercume') goster(); } catch (x) { sehv(f, x); } finally { d.disabled = false; }
});
$('daha').onclick = () => { const a = $('nav').classList.toggle('ac'); $('daha').setAttribute('aria-expanded', a); };
$('cixis').onclick = () => { if (demo) return xeber('Sınaq səhifəsində giriş yoxdur. Real paneldə parol və telefondakı kod soruşulacaq.'); isle(async () => { await api('POST', 'cixis'); men = null; qapi(false); }); };

/* ---------- YÖNLƏNDİRMƏ ---------- */
async function icmal() { const d = sonIcmal = await api('GET', 'icmal'); nisan(d); return d; }
const nisan = (d) => { for (const [k, n] of [['bugun', d.yeni.length + d.tebrik.filter((t) => t.qalan <= 0 && !t.edilib).length], ['sorgu', d.sorgu.filter((q) => q.hal === 'yeni').length], ['adgunu', d.adgunu.filter((a) => a.hal === 'yeni').length]]) { const b = document.querySelector(`#nav [data-k=${k}] .nis`); b.hidden = !n; b.textContent = n; } const o = $('daha').querySelector('.nis'), n = d.adgunu.filter((a) => a.hal === 'yeni').length; o.hidden = !n; o.textContent = n; const cem = d.yeni.length + d.sorgu.filter((q) => q.hal === 'yeni').length; document.title = `${cem ? `(${cem}) ` : ''}Panel | Masterklass Azerbaijan`; };
let evvelki = '';
async function goster() {
  if (!men) return; const h = location.hash.slice(1); if (h === 'esas') return; let [k, id] = h.split('/'); if (!E[k]) { k = 'bugun'; id = ''; }
  const n = ++say, m = $('esas'), basqa = evvelki !== `${k}/${id || ''}`; $('nav').classList.remove('ac'); $('daha').setAttribute('aria-expanded', false); all('#nav a').forEach((a) => a.toggleAttribute('aria-current', a.dataset.k === k)); all('#nav a[aria-current]').forEach((a) => a.setAttribute('aria-current', 'page'));
  if (basqa) m.setAttribute('aria-busy', 'true'); const ax = basqa ? '' : $('axtar')?.value;
  try {
    const t = await E[k](id); if (n !== say) return; m.innerHTML = t; evvelki = `${k}/${id || ''}`;
    if ($('axtar')) { if (basqa) sh = ''; $('axtar').value = ax || ''; all('#cip button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.h === sh)); await siyahi(k); }
    if (basqa) { scrollTo(0, 0); if (goster.oldu) m.focus({ preventScroll: true }); } goster.oldu = true; if (k !== 'bugun') icmal().catch(() => {});
  } catch (e) { if (n === say && men) { m.innerHTML = `${bas('Açılmadı', esc(e.message))}<button class="d a" type="button" id="yene">Yenidən yoxla</button>`; $('yene').onclick = goster; } } finally { m.removeAttribute('aria-busy'); }
}
addEventListener('hashchange', goster);
/* Panel açıq qalanda yeni qeydiyyat özü görünür */
setInterval(async () => { if (!men || document.hidden || pen.open || $('sual').open) return; const iz = (d) => JSON.stringify([d.yeni.map((q) => q.id), d.adgunu.length, d.sorgu.map((q) => q.id)]), e = sonIcmal && iz(sonIcmal), ye = new Set(sonIcmal?.sorgu.map((q) => q.id)); try { const d = await icmal(); if (e && iz(d) !== e) { if (d.sorgu.some((q) => q.hal === 'yeni' && !ye.has(q.id))) xeber('Yeni qiymət sorğusu var.'); else if (d.yeni.length) xeber('Yeni qeydiyyat var.'); if (/^#?(bugun)?$/.test(location.hash)) goster(); } } catch { /* növbəti dəfə yoxlayacaq */ } }, 45000);

/* ---------- GİRİŞ ---------- */
function qapi(qur, m = '') {
  if (pen.open) pen.close(); $('app').hidden = true; const q = $('qapi'); q.hidden = false; $('esas').innerHTML = ''; evvelki = ''; let d = null, v = {};
  const ciz = (bas_, ic_, ok) => { q.innerHTML = `<form class="f" novalidate autocomplete="off"><div><div class="logo">${ic('logo')}<span><b>Masterklass</b><i>Panel</i></span></div><h1>${bas_}</h1></div>${ic_}<span class="xe" role="alert">${esc(m)}</span><button class="d a" type="submit">${ok}</button></form>`; m = ''; const f = q.querySelector('form'); (f.querySelector('input') || f.querySelector('.d')).focus(); f.oninput = (e) => { e.target.removeAttribute('aria-invalid'); f.querySelector('.xe').textContent = ''; }; return f; };
  const gonder = (f, fn) => { f.onsubmit = async (e) => { e.preventDefault(); const b = f.querySelector('.d'); if (b.disabled) return; b.disabled = true; try { await fn(Object.fromEntries(new FormData(f))); } catch (x) { sehv(f, x); } finally { b.disabled = false; } }; };
  if (!qur) return gonder(ciz('Daxil olun', '<label>Parol<input name="parol" type="password" autocomplete="current-password"></label><label>Telefondakı kod<input name="kod" autocomplete="one-time-code" inputmode="numeric" maxlength="12"><small>Telefon yanınızda deyilsə, ehtiyat kod yazın.</small></label><button class="keci" type="button" id="herf" style="justify-self:start">Ehtiyat kod yazacağam</button>', 'Daxil ol'), async (x) => { men = (await api('POST', 'giris', x)).men; ac(); });
  gonder(ciz('Panelin sahibi', `<p class="soft">Yalnız bir hesab yaradılır və o sizsiniz.</p><label>Quraşdırma kodu<input name="qkod" autocomplete="off"><small>Serverin QURASDIRMA_KODU dəyişəni.</small></label><label>Adınız<input name="ad" autocomplete="name"></label><label>Parol<input name="parol" type="password" autocomplete="new-password"><small>${PM}</small></label>`, 'Davam et'), async (x) => {
    v = x; d = await api('POST', 'qurasdir', v);
    gonder(ciz('Telefonunuzu qoşun', qrHisse(d), 'Təsdiqlə'), async (y) => { const r = await api('POST', 'qurasdir', { ...v, gizli: d.gizli, kod: y.kod }); gonder(ciz('Ehtiyat kodlar', kodlar(r.ehtiyat), 'Yazıb saxladım'), async () => { men = r.men; ac(); }); });
  });
}
$('qapi').addEventListener('click', (e) => { if (e.target.id === 'herf') { const k = $('qapi').querySelector('[name=kod]'); k.inputMode = 'text'; k.focus(); } });
function ac() {
  $('qapi').hidden = true; $('qapi').innerHTML = ''; $('app').hidden = false; $('men').textContent = men.ad; 
  if (demo) { $('sinaq').hidden = false; $('sinaq').innerHTML = '<span><b>Sınaq:</b> adlar uydurmadır, dəyişiklik yalnız bu brauzerdə qalır.</span><a class="keci" href="index.html">Sayta bax</a><button type="button" id="sif">Sıfırla</button>'; $('sif').onclick = () => { demo.sifirla(); evvelki = ''; goster(); xeber('Nümunə məlumat qaytarıldı.'); }; }
  if (!demo) try { localStorage.setItem('mk-sahib', 'true'); } catch { /* yaddaş bağlıdır */ } // sahibin öz gəlişləri statistikaya düşmür
  goster();
}
(async () => { try { const r = await api('GET', 'men'); men = r.men; men ? ac() : qapi(r.qurasdir); } catch (e) { qapi(false, e.message); } })();
}
