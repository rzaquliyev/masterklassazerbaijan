/* BÜTÜN SƏHİFƏLƏR: menyu, qeydiyyat pəncərəsi, bölmələrin açılması, düymə toxunuşları */
{
const { _, dil, AY, AYG, $, all, anim, clamp, esc, replay } = MK;
const icon = (n) => $('t-ic').content.querySelector(`[data-i="${n}"]`).innerHTML;
const gun = (d) => `${+d.slice(8)} ${(dil === 'az' ? AY : AYG)[d.slice(5, 7) - 1]}`;
const bugun = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Baku' }).format(new Date());
const siyahi = TEDBIRLER.map((t) => ({ ...t, kecib: t.tarix < bugun })).sort((a, b) => a.kecib - b.kecib || (a.tarix < b.tarix ? -1 : 1));
const aciq = siyahi.filter((t) => !t.kecib);

const yerMetn = (t, say = 1) => t?.qalan == null ? '' : t.qalan < say ? (t.qalan ? _('Cəmi {0} yer qalıb. {1} uşaq üçün gözləmə siyahısına yazılacaqsınız.', t.qalan, say) : _('Yerlər dolub. Gözləmə siyahısına yazılacaqsınız.')) : t.qalan <= 5 ? _('{0} yer qalıb.', t.qalan) : '';
const yas = (t) => _('{0}–{1} yaş', ...t.yas);
const reg = document.querySelector('.reg');

/* ---------- TELEFON MENYUSU ---------- */
const burger = $('burger'), nav = $('nav'), small = matchMedia('(max-width:1180px)');
const menu = (on) => {
  nav.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); burger.setAttribute('aria-label', on ? _('Menyunu bağla') : _('Menyu'));
};
burger.onclick = () => { const on = !nav.classList.contains('open'); menu(on); if (on) nav.querySelector('a').focus({ preventScroll: true }); };
nav.onclick = (e) => e.target.closest('a') && menu(false);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); burger.focus(); } });
document.addEventListener('pointerdown', (e) => { if (nav.classList.contains('open') && !e.target.closest('.bar')) menu(false); });

/* ---------- DİL: seçiləndə eyni bölmədə qalır ---------- */
{
  const d = document.querySelector('.dil'); d.querySelectorAll('a').forEach((x) => { const h = x.getAttribute('href'); x.addEventListener('click', () => { x.href = h + location.search + location.hash; }); });
  document.addEventListener('pointerdown', (e) => { if (d.open && !d.contains(e.target)) d.open = false; }); d.addEventListener('keydown', (e) => { if (e.key === 'Escape' && d.open) { d.open = false; d.firstElementChild.focus(); } });
}

/* ---------- PƏNCƏRƏLƏR VƏ QEYDİYYAT ---------- */
const modal = $('modal'), form = $('form'), done = $('done');
const wa = (t) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}`;
$('f-class').innerHTML = [...aciq.map((t) => `<option value="${t.id}">${esc(t.ad)}, ${gun(t.tarix)}${t.saat ? `, ${t.saat}` : ''}</option>`), `<option value="adgunu">${_('Ad günü tədbiri')}</option>`].join('');
const showForm = (on) => { form.hidden = !on; done.hidden = on; };
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-open],[data-close]');
  if (!b) return;
  if (b.matches('[data-close]')) return b.closest('dialog').close();
  if (b.dataset.open) $('f-class').value = b.dataset.open;
  acar = uuid(); bilet = MK.bilet(); showForm(true); yer(); $('e-form').textContent = ''; menu(false); modal.showModal();
});
document.querySelectorAll('dialog').forEach((d) => d.addEventListener('click', (e) => e.target === d && d.close()));
const uuid = () => crypto.randomUUID?.() || '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
$('raz-m').innerHTML = RAZILIQ.bendler.map((b) => `<li>${esc(b)}</li>`).join('');
$('f-gun').innerHTML = '<option value="">–</option>' + [...Array(31)].map((x_, i) => `<option value="${String(i + 1).padStart(2, 0)}">${i + 1}</option>`).join('');
$('f-ay').innerHTML = '<option value="">–</option>' + AY.map((a, i) => `<option value="${String(i + 1).padStart(2, 0)}">${a}</option>`).join('');
/* Ad günü istəyə bağlıdır: ya tam yazılır, ya heç yazılmır */
const adGunu = () => {
  const g = $('f-gun').value, a = $('f-ay').value, u = $('f-usaq').value.trim(), el = (g || a) && !u ? $('f-usaq') : !g !== !a || (g && +g > new Date(Date.UTC(2024, +a, 0)).getUTCDate()) ? (g ? $('f-ay') : $('f-gun')) : null;
  $('e-usaq').textContent = el?.id === 'f-usaq' ? _('Uşağın adını da yazın.') : ''; $('e-gun').textContent = el && el.id !== 'f-usaq' ? (g && a ? _('Bu ayda belə gün yoxdur.') : _('Günü və ayı birlikdə seçin.')) : '';
  ['f-usaq', 'f-gun', 'f-ay'].forEach((i) => $(i).setAttribute('aria-invalid', $(i) === el)); return el;
};
let bilet = null, acar = uuid(); // eyni açarla iki dəfə göndərilən forma bir dəfə yazılır
const yer = () => { $('f-yer').textContent = yerMetn(aciq.find((t) => t.id == $('f-class').value), +$('f-count').value || 1); };
const XETA = { 'f-name': _('Adınızı yazın.'), 'f-tel': _('Nömrəni tam yazın, məsələn 055 123 45 67.'), 'f-age': _('3 ilə 16 arasında yazın.'), 'f-count': _('1 ilə 30 arasında yazın.'), 'f-raz': _('Davam etmək üçün razılıq işarəsini qoyun.') };
const telOk = (v) => { const n = v.replace(/\D/g, '').length; return n >= 9 && n <= 15; };
const mark = (el, bad, m) => { el.setAttribute('aria-invalid', bad); $(el.id.replace('f-', 'e-')).textContent = bad ? m || XETA[el.id] : ''; };
form.oninput = (e) => { XETA[e.target.id] && mark(e.target, false); if (e.target.closest('.adg') && document.querySelector('.adg [aria-invalid=true]')) adGunu(); $('e-form').textContent = ''; yer(); };
form.onsubmit = async (e) => {
  e.preventDefault(); const go = $('f-go'); if (go.disabled) return;
  const bad = Object.keys(XETA).map($).filter((el) => { const no = !(el.checkValidity() && el.value.trim()) || (el.id === 'f-tel' && !telOk(el.value)); mark(el, no); return no; }); { const x = adGunu(); if (x) bad.splice(bad.findIndex((e) => e.id === 'f-raz') + 1 ? bad.findIndex((e) => e.id === 'f-raz') : bad.length, 0, x); }
  if (bad.length) {
    bad[0].focus();
    for (const el of bad) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
    return;
  }
  const t = aciq.find((x) => x.id == $('f-class').value), ad = $('f-name').value.trim(), y = $('f-age').value, n = $('f-count').value, tedbir = t ? `${t.ad}, ${gun(t.tarix)}` : _('Ad günü tədbiri');
  const mesaj = (k) => wa(`${!k ? _('Salam! Qeydiyyatdan keçmək istəyirəm.') : k.startsWith('MK') ? _('Salam! Saytda qeydiyyatdan keçdim, kodum {0}.', k) : _('Salam! Saytda qeydiyyatdan keçdim.')}\n${_('Tədbir: {0}\nValideyn: {1}\nUşağın yaşı: {2}\nUşaq sayı: {3}', tedbir, ad, y, n)}`);
  go.disabled = true; go.classList.add('gozle');
  try {
    /* Bilet formanın açıldığını sübut edir. Yenisi alınıbsa, server 2 saniyə gözlədir. */
    let bl = bilet && await bilet; if (!bl) { bl = await (bilet = MK.bilet()); if (!window.MKDEMO) await new Promise((r) => setTimeout(r, 2200)); }
    const r = await MK.post('yazil', { dil, nov: t ? 'tedbir' : 'adgunu', tedbir_id: t?.id, ad, telefon: $('f-tel').value, yas: +y, say: +n, usaq: $('f-usaq').value.trim(), dogum: $('f-gun').value && `${$('f-ay').value}-${$('f-gun').value}`, raziyam: $('f-raz').checked, versiya: RAZILIQ.versiya, bilet: bl, reklam: $('f-rek').checked, sirket: $('f-sir').value, acar });
    $('done-t').textContent = r.hal === 'gozleme' ? _('Gözləmə siyahısındasınız') : t ? _('Yazıldınız!') : _('Sorğunuz çatdı!');
    $('sum').textContent = r.hal === 'gozleme' ? _('{0}\nHazırda yer yoxdur. Yer açılanda sizə yazacağıq.\nKodunuz: {1}', tedbir, r.kod) : t ? _('{0}\nKodunuz: {1}\n\nTəsdiq üçün kodu WhatsApp-da göndərin.', tedbir, r.kod) : _('Gün və proqram üçün sizinlə əlaqə saxlayacağıq. Daha tez cavab üçün WhatsApp-da yazın.');
    if (window.MKDEMO) { $('done-t').textContent = _('Az qaldı!'); $('sum').textContent = _('{0}\n\nBu, saytın sınaq nüsxəsidir: yeriniz hələ tutulmayıb. Yazılmaq üçün mesajı WhatsApp-da göndərin.', tedbir); }
    $('wa').href = window.MKDEMO ? mesaj() : mesaj(r.kod || 'adgunu'); acar = uuid(); bilet = null; if (t?.qalan != null && r.hal !== 'gozleme') t.qalan = Math.max(0, t.qalan - n);
    showForm(false); $('done-t').focus(); if (anim && !window.MKDEMO) { const q = modal.getBoundingClientRect(); MK.burst(q.left + q.width / 2, q.top + 60, 60); }
  } catch (x) {
    if (!x.sahe) bilet = null;
    const el = { telefon: $('f-tel'), ad: $('f-name'), yas: $('f-age'), say: $('f-count') }[x.sahe];
    if (el) { mark(el, true, x.message); el.focus(); } else { $('e-form').innerHTML = `${esc(x.message)} <a href="${esc(mesaj())}" target="_blank" rel="noopener">${_('WhatsApp-da bizə yazın')}</a>`; }
  } finally { go.disabled = false; go.classList.remove('gozle'); }
};
/* Səhifələrdəki bütün nömrələr bir yerdən gəlir */
{
  const yazi = '+' + WHATSAPP.replace(/^(994)(\d\d)(\d{3})(\d\d)(\d\d)$/, '$1 $2 $3 $4 $5');
  all('a[href^="tel:"]').forEach((a) => { a.href = `tel:+${WHATSAPP}`; a.lastChild.data = yazi; }); all('a[href^="https://wa.me/994"]').forEach((a) => { a.href = `https://wa.me/${WHATSAPP}`; });
}

/* ---------- Menyu həbi: açıq səhifədə dayanır, siçanın ardınca sürüşür ---------- */
{
  const links = all('.nav>a'), on = document.createElement('div'); on.className = 'nav-on'; on.setAttribute('aria-hidden', 'true'); on.inert = true; on.innerHTML = nav.innerHTML; nav.append(on);
  links.forEach((a, i) => a.style.setProperty('--i', i));
  const now = links.find((a) => a.hasAttribute('aria-current')), pill = (a) => { on.style.setProperty('--l', `${a.offsetLeft}px`); on.style.setProperty('--r', `${nav.clientWidth - a.offsetLeft - a.offsetWidth}px`); };
  const home = () => now?.offsetWidth && pill(now); home(); document.fonts?.ready.then(home); addEventListener('resize', home);
  links.forEach((a) => a.addEventListener('pointerenter', () => pill(a))); nav.addEventListener('pointerleave', home);
}
const wiggle = () => anim && replay(reg, 'ding');
reg.addEventListener('pointerenter', wiggle); if (anim) setTimeout(wiggle, 1400);

/* ---------- Panel aşağı çəkəndə gizlənir, yuxarı çəkəndə qayıdır ---------- */
{
  const bar = $('bar'), video = document.querySelector('.video'); let prev = scrollY;
  const f = () => {
    const y = scrollY, h = video ? video.offsetHeight : 160; bar.classList.toggle('off', y > h * .7 || !video);
    if (Math.abs(y - prev) > 6) { bar.classList.toggle('away', y > prev && y > h && !nav.classList.contains('open') && !bar.querySelector(':focus-visible')); prev = y; }
  };
  addEventListener('scroll', f, { passive: true }); f();
}

/* ---------- Bölmələr görünəndə bir dəfə oynayır ---------- */
all('h1,h2').forEach((h) => {
  if (!anim || h.closest('dialog,.keep')) return;
  h.innerHTML = h.innerHTML.split(/\s*<br>/).map((l, i) => `<span class="l" style="--i:${i}"><span>${l}</span></span>`).join(' '); h.classList.add('lines');
});
all('.doodle path,.paint-in mask path,.draw').forEach((p) => p.setAttribute('pathLength', 1));
all('section,.end').forEach((s) => all('.doodle', s).forEach((e, i) => e.style.setProperty('--i', i)));
all('.end-bg path').forEach((e, i) => e.style.setProperty('--i', i));
const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting || x.boundingClientRect.top < 0) { x.target.classList.add('in'); x.target.dispatchEvent(new Event('seen')); io.unobserve(x.target); } }), { rootMargin: '0px 0px -16% 0px', threshold: .08 });
const watch = (r = document) => all('[data-in]:not(.in)', r).forEach((e) => anim ? io.observe(e) : e.classList.add('in'));

/* ---------- Düymənin rəngi toxunduğun yerdən yayılır ---------- */
addEventListener('pointerover', (e) => { const b = e.target.closest?.('.btn'); if (!b || b.contains(e.relatedTarget)) return; const r = b.getBoundingClientRect(); b.style.setProperty('--x', `${e.clientX - r.left}px`); b.style.setProperty('--y', `${e.clientY - r.top}px`); });

Object.assign(MK, { telOk, uuid, icon, gun, yas, siyahi, aciq, wa, menu, watch, count: (q, r) => all(q, r).forEach((e, i) => e.style.setProperty('--i', i)) });
addEventListener('DOMContentLoaded', () => setTimeout(watch));
}
