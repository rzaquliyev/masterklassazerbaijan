/* ANA SƏHİFƏ: tədbir kartları, rəylər, video, boya dalğaları, fırça izi və rəsm sahəsi */
{
const { _, $, all, anim, clamp, esc, icon, gun, yas, siyahi, burst, replay, count } = MK;
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

$('cards').innerHTML = !siyahi.length ? `<p class="bosdur">${_('Yeni tarixlər tezliklə burada olacaq.')}</p>` : siyahi.map((t, i) => `
  <article class="card${t.kecib ? ' past' : ''}" style="--i:${i}">
    <div class="ph"><img src="${esc(t.sekil)}" width="600" height="400" loading="lazy" alt=""></div>
    <span class="date" style="--c:${esc(t.reng)}">${icon('cal')}${t.kecib ? _('Keçirilib') : gun(t.tarix)}</span>
    <div class="card-b"><h3>${t.kecib ? esc(t.ad) : `<button type="button" data-open="${t.id}">${esc(t.ad)}</button>`}</h3>
      <div class="meta"><ul><li>${icon('age')}${yas(t)}</li><li>${icon('price')}${esc(t.qiymet)}&nbsp;AZN</li></ul><span class="go">${icon('go')}</span></div>
    </div>
  </article>`).join('');

if (!REYLER.length) $('reyler').hidden = true;
$('quotes').innerHTML = REYLER.map((r, i) => `
  <article class="quote" style="--i:${i}">
    <div class="who"><span class="ava" style="background:${esc(r.reng)}">${icon('user')}</span>
      <div><b>${esc(r.ad)}</b><span class="stars${r.ulduz ? '' : ' none'}">${icon('star').repeat(r.ulduz || 5)}</span></div></div>
    <p>“${esc(r.rey)}”</p>
  </article>`).join('');

/* ---------- OXLAR: telefonda sürüşdürür, kompüterdə kartları dövr etdirir ---------- */
function step(box, dir) {
  if (box.scrollWidth > box.clientWidth + 8) {
    const w = box.firstElementChild.offsetWidth + 14;
    box.scrollBy({ left: dir * w, behavior: !anim ? 'auto' : 'smooth' });
    return;
  }
  const items = [...box.children], before = new Map(items.map((e) => [e, e.offsetLeft]));
  dir > 0 ? box.append(box.firstElementChild) : box.prepend(box.lastElementChild);
  if (!anim) return;
  for (const e of box.children) {
    const dx = before.get(e) - e.offsetLeft;
    const wrapped = Math.abs(dx) > box.clientWidth / 2;
    e.animate(wrapped ? [{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }] : [{ transform: `translateX(${dx}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
}
document.querySelectorAll('[data-prev]').forEach((b) => b.onclick = () => step($(b.dataset.prev), -1));
document.querySelectorAll('[data-next]').forEach((b) => b.onclick = () => step($(b.dataset.next), 1));

/* ---------- VİDEO ---------- */
const video = $('video'), pause = $('pause');
const sync = () => { pause.classList.toggle('paused', video.paused); pause.setAttribute('aria-label', video.paused ? _('Videonu oynat') : _('Videonu dayandır')); };
video.addEventListener('play', sync); video.addEventListener('pause', sync);
pause.onclick = () => video.paused ? video.play().catch(() => {}) : video.pause();
if (!anim) { video.autoplay = false; video.pause(); } else video.play().catch(() => {});
sync();

/* ---------- Bölmələrin öz hərəkəti ---------- */
for (const q of ['.w i', '.benefits li', '.gallery>img', '.checks li']) count(q);
function countUp(b) {
  const node = b.firstChild, m = node.data.match(/^(\d+)(.*)$/); if (!m || +m[1] < 10) return;
  b.style.minWidth = `${b.offsetWidth}px`;
  const t0 = performance.now(), end = +m[1];
  const f = (t) => { const p = clamp((t - t0) / 1100), v = Math.round(end * (1 - (1 - p) ** 4)); node.data = v + (p < 1 ? '' : m[2]); if (p < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}
const hop = (li) => { li.classList.remove('hop'); void li.offsetWidth; li.classList.add('hop'); };
if (anim) {
  const hero = document.querySelector('.hero'), text = hero.querySelector('.hero-text'), be = document.querySelector('.benefits');
  hero.classList.add('wait');
  text.addEventListener('seen', () => { all('[data-n]', text).forEach(countUp); hero.classList.remove('wait'); });
  be.addEventListener('seen', () => all('li', be).forEach((li, i) => setTimeout(hop, 420 + i * 110, li)));
  $('hero-pic').addEventListener('seen', () => setTimeout(() => $('hero-pic').classList.add('dry'), 1650));
  // Fotolar yığının ortasından açılır: hər birinin mərkəzə qədər məsafəsi
  const g = document.querySelector('.gallery'), gw = g.clientWidth;
  all('img', g).forEach((im) => { im.style.setProperty('--fx', `${Math.round(gw / 2 - im.offsetLeft - im.offsetWidth / 2)}px`); im.style.setProperty('--fy', `${Math.round(g.clientHeight / 2 - im.offsetTop - im.offsetHeight / 2)}px`); });
  if (fine) all('.benefits li').forEach((li) => li.addEventListener('pointerenter', () => hop(li)));
}

/* ---------- Fırça izi: səhifəni aşağı çəkdikcə fırça bölmələrin arasından keçir ---------- */
const page = document.querySelector('.page'), trail = $('trail'), [t1, t2] = all('path.t1,path.t2', trail), tip = trail.querySelector('.tip');
let table = [], len = 0, drawn = 0, lastX = 0, lean = 0, thick = 60;
function layTrail() {
  if (!anim) return;
  const W = page.clientWidth, top = page.getBoundingClientRect().top, H = page.offsetHeight;
  const box = (q) => { const r = document.querySelector(q).getBoundingClientRect(); return { t: r.top - top, b: r.bottom - top, m: (r.top + r.bottom) / 2 - top }; };
  const wide = W > 1180, h = box('.hero'), ev = box('.events'), be = box('.benefits'), ph = box('.photos'), pa = box('.party'), re = box('.reviews'), en = box('.end');
  const P = wide
    ? [[W * .9, h.b - 60], [W * .985, ev.m - 40], [W * .8, ev.b + 6], [W * .3, ev.b + 18], [W * .015, be.m + 20], [W * .06, be.b + 30], [W * .5, ph.t + 14], [W * .985, ph.m], [W * .82, pa.t - 6], [W * .3, pa.t + 8], [W * .012, pa.m], [W * .1, pa.b + 6], [W * .6, re.t + 10], [W * .97, re.t + 90], [W * .968, re.m + 40], [W * .925, en.t + 34]]
    : [[W * .8, h.b - 50], [W * .94, h.b + 70], [W * .97, ev.t + 230], [W * .6, ev.m + 40], [W * .04, ev.m + 150], [W * .45, ev.b - 14], [W * .95, be.t + 20], [W * .975, be.b], [W * .955, ph.t + 190], [W * .5, ph.m + 10], [W * .03, ph.b - 90], [W * .3, pa.t - 14], [W * .985, pa.m], [W * .95, re.t + 40], [W * .96, re.m - 30], [W * .6, re.b - 40], [W * .74, en.t + 34]];
  let d = `M${P[0]}`;
  for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], e = P[i + 2] || c; d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c}`; }
  trail.setAttribute('width', W); trail.setAttribute('height', H); trail.querySelector('linearGradient').setAttribute('y2', H);
  thick = wide ? 46 : 30; t1.setAttribute('d', d); t2.setAttribute('d', d); t1.style.strokeWidth = thick; t2.style.strokeWidth = thick * .16;
  len = t1.getTotalLength(); table = [];
  for (let i = 0, y = -1e9; i <= 240; i++) { const l = len * i / 240, q = t1.getPointAtLength(l); y = Math.max(y, q.y); table.push([y, l]); }
  t1.style.strokeDasharray = t2.style.strokeDasharray = `${len} ${len}`; drawn = Math.min(drawn, len); brush();
}
const TIPS = ['#F2B21F', '#F9765A', '#E26A8E', '#8B6BE8', '#3FA88E'];
function brush() {
  t1.style.strokeDashoffset = len - drawn; t2.style.strokeDashoffset = len - drawn + thick * .3;
  const q = t1.getPointAtLength(drawn); lean += (clamp((q.x - lastX) * .6, -16, 16) - lean) * .15; lastX = q.x;
  tip.setAttribute('transform', `translate(${q.x} ${q.y}) rotate(${lean.toFixed(2)}) scale(${thick / 42})`);
  tip.style.setProperty('--tip', TIPS[Math.min(4, drawn / len * 5 | 0)]); trail.style.visibility = drawn < 8 ? 'hidden' : 'visible';
}
function want(y) { let a = 0, b = table.length - 1; while (a < b) { const m = a + b >> 1; table[m][0] < y ? a = m + 1 : b = m; } return table[a]?.[1] || 0; }

/* ---------- Bir scroll dövrü hamısını idarə edir ---------- */
const vbox = document.querySelector('.video'), vtext = document.querySelector('.video-text'), pours = all('.pour'), stars = all('.hero>.doodle');
let vh = 1, heroY = 0, raf = 0, mx = 0, my = 0, cx = 0, cy = 0, playing = !video.paused;
function measure() { vh = vbox.offsetHeight; heroY = document.querySelector('.hero').getBoundingClientRect().top + scrollY; layTrail(); ask(); }
function frame() {
  raf = 0; let more = false; const y = scrollY, p = clamp(y / vh);
  if (anim) {
    if (p < 1) {
      pours.forEach((w, i) => w.style.translate = `0 ${100 - clamp(p / (.18 + i * .1)) * 100}%`);
      video.style.transform = `translateY(${-p * 7}%) scale(${1 + p * .07})`; vtext.style.transform = `translateY(${-p * 26}vh)`; vtext.style.opacity = 1 - clamp((p - .25) * 2.6);
    }
    cx += (mx - cx) * .1; cy += (my - cy) * .1; if (Math.abs(mx - cx) + Math.abs(my - cy) > .004) more = true;
    const hp = (y - heroY) / vh; if (Math.abs(hp) < 1.1) stars.forEach((s, i) => { const k = 1 + (i * 37 % 5) / 2; s.style.translate = `${(cx * k * 7).toFixed(1)}px ${(cy * k * 6 - hp * k * 16).toFixed(1)}px`; });
    const goal = y + innerHeight >= document.documentElement.scrollHeight - 40 ? len : want(y - heroY + innerHeight * .6); if (Math.abs(goal - drawn) > .6) { drawn += (goal - drawn) * .11; brush(); more = true; }
  }
  // görünməyən video işləməsin
  if (y > vh * 1.02 && !video.paused) { playing = true; video.pause(); } else if (y < vh && playing && video.paused) { playing = false; video.play().catch(() => {}); }
  if (more) ask();
}
const ask = () => { raf ||= requestAnimationFrame(frame); };
$('pause').addEventListener('click', () => { playing = false; });
addEventListener('scroll', ask, { passive: true });
let rt; const later = () => { clearTimeout(rt); rt = setTimeout(measure, 150); };
addEventListener('resize', later); new ResizeObserver(later).observe(page); document.fonts?.ready.then(measure); measure();
if (anim && fine) {
  document.querySelector('.hero').addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; ask(); });
  $('cards').addEventListener('pointermove', (e) => { const c = e.target.closest('.card:not(.past)'); if (!c) return; const r = c.getBoundingClientRect(); c.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - .5) * 10}deg`); c.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - .5) * -8}deg`); });
  $('cards').addEventListener('pointerout', (e) => { const c = e.target.closest('.card'); if (c && !c.contains(e.relatedTarget)) { c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); } });
}

/* ---------- Hədiyyə ---------- */
const gift = $('gift');
gift.onclick = () => { const r = gift.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height * .35); gift.classList.remove('open'); void gift.offsetWidth; gift.classList.add('open'); };
gift.addEventListener('animationend', () => gift.classList.remove('open'));

/* ---------- "Gəlin, birlikdə yaradaq": ziyarətçi yaşıl sahədə rəsm çəkir ---------- */
const cv = $('canvas'), end = $('elaqe'), g2 = cv.getContext('2d'), dots = all('.palette button'), clear = $('clear');
let color = '#EE3F55', pen = null, ratio = 1;
function fit() {
  const r = cv.getBoundingClientRect(), k = Math.min(devicePixelRatio, 2); if (!r.width || (cv.width === Math.round(r.width * k) && cv.height === Math.round(r.height * k))) return;
  const old = cv.width && !clear.hidden ? createImageBitmap(cv) : null; ratio = k; cv.width = Math.round(r.width * k); cv.height = Math.round(r.height * k);
  old?.then((b) => g2.drawImage(b, 0, 0));
}
new ResizeObserver(fit).observe(cv);
function dab(x, y, r) { g2.fillStyle = color; g2.beginPath(); g2.arc(x * ratio, y * ratio, r * ratio, 0, 7); g2.fill(); }
function splat(x, y) { dab(x, y, 15); for (let i = 0; i < 9; i++) { const a = i * .7 + Math.random(), d = 16 + Math.random() * 24; dab(x + Math.cos(a) * d, y + Math.sin(a) * d, 2 + Math.random() * 5); } used(); }
const used = () => { clear.hidden = false; };
dots.forEach((b, i) => b.onclick = () => {
  const same = b.getAttribute('aria-pressed') === 'true'; dots.forEach((d) => d.setAttribute('aria-pressed', d === b && !same));
  end.classList.toggle('drawing', !same); color = b.dataset.c; if (same) return;
  const r = cv.getBoundingClientRect(), phone = r.width <= 1180; splat(r.width * (phone ? .5 + i * .14 : .19 + i * .02), r.height * (phone ? .63 : .34 + i * .2));
});
const at = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
cv.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch' && !end.classList.contains('drawing')) return; pen = at(e); cv.setPointerCapture(e.pointerId); dab(...pen, 7); used(); });
cv.addEventListener('pointermove', (e) => {
  if (!pen) return;
  for (const ev of e.getCoalescedEvents?.() || [e]) { const q = at(ev), v = Math.hypot(q[0] - pen[0], q[1] - pen[1]); g2.strokeStyle = color; g2.lineCap = 'round'; g2.lineWidth = clamp(17 - v * .25, 7, 16) * ratio; g2.beginPath(); g2.moveTo(pen[0] * ratio, pen[1] * ratio); g2.lineTo(q[0] * ratio, q[1] * ratio); g2.stroke(); pen = q; }
});
for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => { pen = null; });
clear.onclick = () => { g2.clearRect(0, 0, cv.width, cv.height); clear.hidden = true; dots.forEach((d) => d.setAttribute('aria-pressed', false)); end.classList.remove('drawing'); };
}
