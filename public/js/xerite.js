/* ÇATDIRILMA XƏRİTƏSİ: EKRAN VƏ İDARƏ. Qaydalar xerite-qayda.js faylındadır.
   Bütün şəkil bir SVG koordinat sistemindədir (hər xana 100 vahid), ona görə hədiyyə heç bir ölçüdə xanadan kənara çıxa bilməz. */
{
const { _, $, all, anim, esc, get, set, replay, sfx, soundBtn, burst, addStars, stars, fullscreen } = MK, { Xerite, seviyye } = XQ;
const map = $('map'), NS = 'http://www.w3.org/2000/svg', wait = (ms) => new Promise((r) => setTimeout(r, ms));
const S = { lvl: 0, solo: false, ad: _('Balaca kuryer'), faza: 'menu', x: null, yol: [], ipucu: 0, hesab: 0, cur: 0, pas: false };
const mx = (c) => (c % S.x.n) * 100 + 50, my = (c) => (c / S.x.n | 0) * 100 + 50;
const use = (id, c, cls = '', s = 88) => `<g class="obj ${cls}" data-c="${c}"><use href="#${id}" x="${mx(c) - s / 2}" y="${my(c) - s / 2}" width="${s}" height="${s}"/></g>`;

/* ---------- Çəkmək ---------- */
function draw() {
  const x = S.x, n = x.n; map.setAttribute('viewBox', `-14 -14 ${n * 100 + 28} ${n * 100 + 28}`);
  let cells = ''; for (let c = 0; c < n * n; c++) cells += `<rect class="c${(c % n + (c / n | 0)) % 2 ? ' alt' : ''}${x.dolu(c) ? '' : ' free'}" x="${c % n * 100 + 3}" y="${(c / n | 0) * 100 + 3}" width="94" height="94" rx="20"/>`;
  map.innerHTML = `<rect x="-14" y="-14" width="${n * 100 + 28}" height="${n * 100 + 28}" rx="38" fill="#C9D9F3"/>${cells}
    <path class="road r1"/><path class="road r2"/><path class="road r3"/><rect class="tip-c" id="tipc" width="94" height="94" rx="20"/>
    ${use('s-ev', x.ev, '', 96)}${x.mavi >= 0 ? use('s-mavi', x.mavi, 'mavi', 74) : ''}${x.konfet.map((k) => use('s-konfet', k, 'konfet', 66)).join('')}
    <g id="snow"></g><g id="tree" transform="translate(${mx(x.yolka) - 50} ${my(x.yolka) - 54})"><g class="obj" data-c="${x.yolka}"><use href="#s-yolka" width="100" height="100"/></g><g id="tree-l">${[[50, 30], [38, 47], [60, 50], [30, 66], [50, 66], [70, 68]].map(([a, b], i) => `<circle cx="${a}" cy="${b}" r="4" style="--i:${i}"/>`).join('')}</g></g>
    <circle class="end-dot" id="dot" r="16"/><g id="sled"></g><rect class="cur" id="cur" width="94" height="94" rx="20"/>`;
  map.classList.remove('lit'); snow(); road(); cursor(S.x.ev);
}
function snow() {
  const g = $('snow'), now = new Set(all('.snow', g).map((e) => +e.dataset.c));
  all('.snow', g).forEach((e) => S.x.qar.has(+e.dataset.c) || e.remove());
  for (const c of S.x.qar) if (!now.has(c)) { const e = document.createElementNS(NS, 'g'); e.setAttribute('class', 'snow'); e.dataset.c = c; e.style.pointerEvents = 'none'; e.innerHTML = `<use href="#s-qar" x="${mx(c) - 47}" y="${my(c) - 48}" width="94" height="94"/>`; g.append(e); }
}
/* Yol xanaların ortasından keçir, dönüşlər yumru olur */
function line(p) {
  if (p.length < 2) return '';
  let d = `M${mx(p[0])} ${my(p[0])}`;
  for (let i = 1; i < p.length - 1; i++) { const [a, b, c] = [p[i - 1], p[i], p[i + 1]], X = mx(b), Y = my(b), r = 34; d += `L${X + Math.sign(mx(a) - X) * r} ${Y + Math.sign(my(a) - Y) * r}Q${X} ${Y} ${X + Math.sign(mx(c) - X) * r} ${Y + Math.sign(my(c) - Y) * r}`; }
  return d + `L${mx(p.at(-1))} ${my(p.at(-1))}`;
}
function road() {
  const d = line(S.yol); all('.road', map).forEach((r) => r.setAttribute('d', d));
  const e = S.yol.at(-1), dot = $('dot'), show = S.faza === 'yol' && e !== S.x.yolka; dot.style.display = show ? '' : 'none'; if (show) { dot.setAttribute('cx', mx(e)); dot.setAttribute('cy', my(e)); }
}
function cursor(c) { S.cur = c; $('cur').setAttribute('x', mx(c) - 47); $('cur').setAttribute('y', my(c) - 47); }

/* ---------- Yazılar və düymələr ---------- */
let msgT;
const say = (h, p, bad) => { $('say-h').textContent = h; $('say-p').textContent = p; $('say-p').classList.toggle('no', !!bad); };
function panel() {
  const x = S.x, qar = S.faza === 'qar', yol = S.faza === 'yol', fin = S.yol.at(-1) === x.yolka;
  $('lv').textContent = _('Səviyyə {0}', S.lvl + 1); $('st').textContent = stars();
  $('jar').innerHTML = qar ? `<span>${_('Qar yığını')} <b>${x.qar.size} / ${x.s.qar}</b></span>` : `<span>${_('Addım')} <b>${S.yol.length - 1}</b></span>${x.konfet.length ? `<span>${_('Konfet')} <b>${x.konfet.filter((k) => S.yol.includes(k)).length} / ${x.konfet.length}</b></span>` : ''}${S.ipucu ? `<span>${_('İpucu')} <b>${S.ipucu}</b></span>` : ''}`;
  $('b1').textContent = qar ? _('Təmizlə') : _('Geri al'); $('b1').disabled = qar ? !x.qar.size : !yol || S.yol.length < 2;
  $('b2').hidden = qar; $('b2').disabled = !yol || fin;
  $('go').textContent = qar ? _('Hazırdır') : _('Yola sal'); $('go').disabled = qar ? !x.qar.size || !x.qalan() : !yol || !fin;
}
function text() {
  const x = S.x;
  if (S.faza === 'qar') return x.qalan() ? say(_('Valideynin növbəsi'), `${_('Boş xanaya toxunun, qar yağsın.')} ${_(x.s.yeni)}`) : say(_('Yol tam bağlandı'), _('Bir qar yığınını götürün.'), 1);
  if (S.faza === 'yol') return S.yol.at(-1) === x.yolka ? say(_('Yol hazırdır!'), _('İndi hədiyyəni yola sal.')) : say(_('Növbə: {0}', S.ad), x.mavi >= 0 && !S.yol.includes(x.mavi) ? _('Evdən yol çək. Əvvəl mavi hədiyyəni götür.') : x.mavi >= 0 ? _('Mavi hədiyyə səndədir! İndi yolkaya get.') : _('Barmağını evdən yolkaya qədər sürüşdür.'));
}
function note(p) { say(S.faza === 'yol' ? S.ad : _('Diqqət'), p, 1); clearTimeout(msgT); msgT = setTimeout(text, 2400); }
const nope = (c) => { sfx.bad(); const o = map.querySelector(`.obj[data-c="${c}"],.snow[data-c="${c}"]`); if (o) replay(o, 'no'); };
const refresh = () => { clearTimeout(msgT); road(); panel(); text(); };

/* ---------- Gediş ---------- */
function tapQar(c) {
  const q = S.x.qar; if (S.x.dolu(c)) return nope(c);
  if (q.has(c)) q.delete(c); else if (q.size >= S.x.s.qar) { nope(c); return note(_('Bu səviyyədə ən çox {0} qar yığını olar.', S.x.s.qar)); } else q.add(c);
  sfx.put(); snow(); refresh();
}
function stepTo(c, tap) {
  const x = S.x, r = x.addim(S.yol, c), i = S.yol.indexOf(c);
  if (r === 'ok') { S.yol.push(c); c === x.mavi ? sfx.pick() : x.konfet.includes(c) ? sfx.pop() : c === x.yolka ? sfx.pick() : sfx.step(); cursor(c); refresh(); return true; }
  if (r === 'geri' || (tap && i >= 0 && r !== 'eyni')) { S.yol.length = r === 'geri' ? S.yol.length - 1 : i + 1; sfx.step(); cursor(S.yol.at(-1)); refresh(); return true; }
  if (tap && r === 'qar') { nope(c); note(_('Burada qar var, keçmək olmur.')); } else if (r === 'mavi') { if (tap || S.last !== c) { nope(c); note(_('Əvvəl mavi hədiyyəni götür!')); } S.last = c; } else if (tap && r === 'uzaq') { sfx.bad(); note(_('Yolun ucundakı qonşu xanaya toxun.')); }
  return false;
}
const cellAt = (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(map.getScreenCTM().inverse()), n = S.x.n, c = Math.floor(p.x / 100), r = Math.floor(p.y / 100); return { c: c < 0 || r < 0 || c >= n || r >= n ? -1 : r * n + c, x: p.x, y: p.y }; };
const quiet = () => { map.dataset.quiet = ''; map.focus({ preventScroll: true }); };
map.addEventListener('blur', () => delete map.dataset.quiet);
let pen = null;
map.addEventListener('pointerdown', (e) => {
  const q = cellAt(e); if (q.c < 0) return; e.preventDefault(); quiet();
  if (S.faza === 'qar') return tapQar(q.c);
  if (S.faza !== 'yol') return;
  pen = q; S.last = -1; try { map.setPointerCapture(e.pointerId); } catch { /* köhnə brauzer */ } stepTo(q.c, true);
});
map.addEventListener('pointermove', (e) => {
  if (!pen || S.faza !== 'yol') return;
  const q = cellAt(e), k = Math.max(1, Math.ceil(Math.hypot(q.x - pen.x, q.y - pen.y) / 22)); // sürətli hərəkətdə də xana buraxılmır
  for (let i = 1; i <= k; i++) {
    const X = pen.x + (q.x - pen.x) * i / k, Y = pen.y + (q.y - pen.y) * i / k, c = Math.floor(X / 100), r = Math.floor(Y / 100);
    if (c < 0 || r < 0 || c >= S.x.n || r >= S.x.n || Math.hypot(X - c * 100 - 50, Y - r * 100 - 50) > 44) continue; // yalnız xananın ortası sayılır, künclər yox
    const id = r * S.x.n + c; if (id !== S.yol.at(-1)) stepTo(id, false);
  }
  pen = q;
});
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { pen = null; });
map.addEventListener('keydown', (e) => {
  delete map.dataset.quiet;
  const d = { ArrowUp: -S.x?.n, ArrowDown: S.x?.n, ArrowLeft: -1, ArrowRight: 1 }[e.key], n = S.x?.n;
  if (d) { e.preventDefault(); const c = S.faza === 'yol' ? S.yol.at(-1) : S.cur, t = c + d; if (t < 0 || t >= n * n || (Math.abs(d) === 1 && (t / n | 0) !== (c / n | 0))) return; if (S.faza === 'yol') { S.last = -1; stepTo(t, true); } else cursor(t); }
  else if ((e.key === 'Enter' || e.key === ' ') && S.faza === 'qar') { e.preventDefault(); tapQar(S.cur); }
});
function hint() {
  const y = S.x.qalan(S.yol); if (!y) { sfx.bad(); return note(_('Buradan çıxış yoxdur. "Geri al" düyməsinə bas.')); }
  S.ipucu++; panel(); const t = $('tipc'); t.setAttribute('x', mx(y[1]) - 47); t.setAttribute('y', my(y[1]) - 47); replay(t, 'isiq'); sfx.put();
}

/* ---------- Yola salmaq ---------- */
async function send() {
  S.faza = 'gedir'; panel(); say(_('Hədiyyə yoldadır!'), _('Yolkaya çatana qədər gözlə.'));
  const p = map.querySelector('.r2'), L = p.getTotalLength() - 40, sled = $('sled'), k = S.yol.length - 1; let shown = 0;
  sled.innerHTML = '<g id="sled-b"><use href="#s-kirsa" x="-46" y="-52" width="92" height="92"/></g>';
  const visit = (i) => { const c = S.yol[i]; if (c === S.x.mavi) { sfx.pick(); map.querySelector('.mavi')?.classList.add('got'); $('sled-b').insertAdjacentHTML('afterbegin', '<use href="#s-mavi" x="-30" y="-66" width="42" height="42"/>'); } else if (S.x.konfet.includes(c)) { sfx.pop(); map.querySelector(`.konfet[data-c="${c}"]`)?.classList.add('got'); } else if (i < k) sfx.step(); };
  await new Promise((done) => {
    const t0 = performance.now(), T = anim ? 330 * k + 200 : 1;
    const f = (t) => {
      let u = Math.min(1, (t - t0) / T); u = u < .5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2; const q = p.getPointAtLength(L * u), z = p.getPointAtLength(Math.min(L, L * u + 6)), left = z.x < q.x - .5;
      if (left !== S.sol && Math.abs(z.x - q.x) > .5) S.sol = left;
      sled.setAttribute('transform', `translate(${q.x} ${q.y + Math.sin(t / 60) * 1.4}) scale(${S.sol ? -1 : 1} 1)`);
      while (shown < k && u * k >= shown + .98) visit(++shown);
      u < 1 ? requestAnimationFrame(f) : done();
    }; requestAnimationFrame(f);
  });
  map.classList.add('lit'); sfx.win(); const b = $('tree').getBoundingClientRect(); burst(b.left + b.width / 2, b.top + b.height / 3, 80);
  const r = S.x.ulduz(S.yol), cem = r.esas + r.bonus; S.hesab += cem; addStars(cem); if (S.lvl + 1 > get('xerite', 0)) set('xerite', S.lvl + 1);
  panel(); await wait(anim ? 1300 : 200); result(r);
}

/* ---------- Pəncərələr ---------- */
const over = $('over'), card = $('card'), open = (h) => { card.innerHTML = h; if (!over.open) over.showModal(); card.querySelector('[autofocus],.main')?.focus(); };
over.addEventListener('cancel', (e) => S.faza === 'menu' && e.preventDefault());
const art = (...i) => `<svg class="art" viewBox="0 0 ${i.length * 100} 100" aria-hidden="true">${i.map((s, k) => `<use href="#${s}" x="${k * 100 + 4}" y="4" width="92" height="92"/>`).join('')}</svg>`;
function menu() {
  S.faza = 'menu'; const m = Math.min(4, get('xerite', 0));
  open(`${art('s-ev', 's-kirsa', 's-yolka')}<h2>${_('Çatdırılma xəritəsi')}</h2><p>${_('Hədiyyəni evdən yolkaya ən qısa yolla çatdır. Qar olan xanadan keçmək olmur.')}</p>
  <fieldset class="pick"><legend class="vh">${_('Kim oynayır')}</legend><label><input type="radio" name="kim" value="0" ${S.solo ? '' : 'checked'}><span>${_('Valideyn və uşaq')}</span></label><label><input type="radio" name="kim" value="1" ${S.solo ? 'checked' : ''}><span>${_('Tək oynayıram')}</span></label></fieldset>
  <label for="ad">${_('Uşağın adı')}<input id="ad" maxlength="14" autocomplete="off" placeholder="${_('məsələn, Ayan…')}" value="${esc(get('ad', ''))}"></label>
  <fieldset class="pick"><legend class="vh">${_('Səviyyə')}</legend>${[0, 1, 2, 3, 4].map((i) => `<label><input type="radio" name="lv" value="${i}" ${i === m ? 'checked' : ''} ${i > m ? 'disabled' : ''} aria-label="${_('Səviyyə {0}', i + 1)}"><span>${i + 1}</span></label>`).join('')}</fieldset>
  <button class="gb main" data-a="start">${_('Başla')}</button><button class="gb" data-a="fsstart">${_('Tam ekranda başla')}</button>`);
}
function begin() {
  S.x = new Xerite(S.lvl); S.yol = [S.x.ev]; S.ipucu = 0; S.sol = false; S.faza = 'qar'; draw();
  if (S.solo) { S.x.qarYagsin(); snow(); S.faza = 'yol'; road(); }
  panel(); text(); if (over.open) over.close(); map.classList.toggle('place', !S.solo);
}
function pass() { S.faza = 'novbe'; panel(); open(`${art('s-qar', 's-kirsa')}<h2>${esc(_('Növbə: {0}', S.ad))}</h2><p>${esc(_('Qar yağdı! Telefonu və ya planşeti {0} götürsün.', S.ad))}</p><button class="gb main" data-a="kid">${_('Mən hazıram')}</button>`); }
function result(r) {
  const s = S.yol.length - 1, q = S.x.enQisa();
  S.faza = 'bitdi'; open(`<div class="big-stars" role="img" aria-label="${_('{0} ulduz', r.esas)}">${[0, 1, 2].map((i) => `<svg viewBox="0 0 24 24" class="${i < r.esas ? 'on' : ''}" style="--i:${i}"><use href="#s-star"/></svg>`).join('')}</div>
  <h2>${s <= q ? _('Ən qısa yolu tapdın!') : _('Hədiyyə çatdı!')}</h2><p>${esc(_('{0}: {1} addım, ən qısa yol {2} addımdır.', S.ad, s, q))}${r.bonus ? ` ${_('Konfet üçün +{0} ulduz.', r.bonus)}` : ''}</p><p><b>${_('Bu oyunda {0} ulduz topladın.', S.hesab)}</b></p>
  <button class="gb main" data-a="next">${_('Növbəti səviyyə')}</button><div class="g-row"><button class="gb" data-a="again">${_('Yenidən')}</button><button class="gb" data-a="menu">${_('Menyu')}</button></div>`);
}
card.addEventListener('click', async (e) => {
  const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
  if (a === 'start' || a === 'fsstart') {
    S.solo = card.querySelector('[name=kim]:checked').value === '1'; S.lvl = +card.querySelector('[name=lv]:checked').value; const ad = $('ad').value.trim(); set('ad', ad); S.ad = ad || _('Balaca kuryer'); S.hesab = 0;
    if (a === 'fsstart') await fullscreen(); sfx.step(); begin();
  } else if (a === 'kid') { S.faza = 'yol'; over.close(); map.classList.remove('place'); refresh(); quiet(); }
  else if (a === 'next') { S.lvl++; begin(); } else if (a === 'menu') menu();
  else if (a === 'again') { S.yol = [S.x.ev]; S.ipucu = 0; S.faza = 'yol'; draw(); refresh(); over.close(); }
});
over.addEventListener('close', () => { if (S.faza === 'novbe') { S.faza = 'qar'; panel(); text(); } else if (S.faza === 'bitdi') { S.faza = 'yol'; S.yol = [S.x.ev]; draw(); refresh(); } });
$('b1').onclick = () => { if (S.faza === 'qar') { S.x.qar.clear(); snow(); } else if (S.yol.length > 1) { S.yol.pop(); cursor(S.yol.at(-1)); } sfx.step(); refresh(); };
$('b2').onclick = hint; $('go').onclick = () => { if (S.faza === 'qar') pass(); else send(); };
$('fs').onclick = fullscreen; soundBtn($('ses')); S.x = new Xerite(0); S.yol = [S.x.ev]; draw(); panel(); menu();
}
