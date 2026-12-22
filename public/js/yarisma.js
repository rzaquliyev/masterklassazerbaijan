/* YARIŞMALAR: rəsm lövhəsi və şəxsi sərgi. Rəsmlər yalnız bu brauzerdə saxlanır. */
{
const { _, $, all, get, set, wa, gun, burst, sfx, replay, clamp } = MK, cv = $('art'), g = cv.getContext('2d', { willReadFrequently: true }), W = cv.width, H = cv.height;
$('yr-m').textContent = YARISMA.movzu; $('yr-x').textContent = [YARISMA.son && _('Son tarix {0}', gun(YARISMA.son)), YARISMA.mukafat && _('Mükafat: {0}', YARISMA.mukafat)].filter(Boolean).join('. ');
$('yr-wa').href = wa(_('Salam! "{0}" yarışması üçün rəsm göndərirəm.\nUşağın adı:\nYaşı:\n(rəsmi bu mesaja əlavə edin)', YARISMA.movzu));
let col = '#2F93DB', sz = 22, pen = null, sheet = 'bos', undo = [], dirty = false;
/* Kağızın üstündəki konturlar boyanın üstündə qalır */
const line = {
  bos: () => {},
  yolka: () => { const p = new Path2D('M600 110c50 95 105 160 175 215h-62c55 85 115 145 190 195h-70c60 85 130 145 215 190-280 40-616 40-896 0 85-45 155-105 215-190h-70c75-50 135-110 190-195h-62c70-55 125-120 175-215zM545 724v90h110v-90M600 60l15 32 35 5-26 24 7 35-31-17-31 17 7-35-26-24 35-5zM470 360q130 50 260 0M390 560q210 70 420 0'); g.stroke(p); for (const [x, y] of [[560, 270], [650, 300], [500, 460], [620, 480], [720, 450], [430, 650], [560, 660], [680, 640], [800, 660]]) { g.beginPath(); g.arc(x, y, 22, 0, 7); g.stroke(); } },
  qar: () => { for (const [y, r] of [[250, 105], [440, 145], [690, 190]]) { g.beginPath(); g.arc(600, y, r, 0, 7); g.stroke(); } g.stroke(new Path2D('M500 170h200M530 170V70h140v100M690 262l-85 16 0-32zM470 340q130 50 260 0l10 44q-140 54-280 0zM660 372l40 110-52 14-34-110M455 420L300 340M330 356l-44 6M340 361l-14-46M745 420l155-80M868 356l46 6M860 361l14-46M150 830q450 60 900 0')); for (const [x, y, r] of [[565, 232, 10], [635, 232, 10], [600, 455, 13], [600, 515, 13]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); } },
};
const outline = () => { g.save(); g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#171B2B'; g.lineWidth = 9; g.lineCap = g.lineJoin = 'round'; line[sheet](); g.restore(); };
const paper = () => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); outline(); };
const keep = () => { undo.push(g.getImageData(0, 0, W, H)); if (undo.length > 8) undo.shift(); dirty = true; };
const at = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
cv.addEventListener('pointerdown', (e) => { if (!e.isPrimary) return; keep(); $('ghost').classList.add('off'); pen = at(e); try { cv.setPointerCapture(e.pointerId); } catch { /* */ } stroke(pen, pen); });
function stroke(a, b) { g.strokeStyle = col; g.lineCap = g.lineJoin = 'round'; g.lineWidth = sz * 1.5; g.beginPath(); g.moveTo(...a); g.lineTo(b[0] + .01, b[1]); g.stroke(); }
cv.addEventListener('pointermove', (e) => { if (!pen) return; for (const v of e.getCoalescedEvents?.() || [e]) { const q = at(v); stroke(pen, q); pen = q; } });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { if (pen) { pen = null; outline(); } });
const press = (q, b) => all(q).forEach((x) => x.setAttribute('aria-pressed', x === b));
document.querySelector('.tools').onclick = (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.col) { col = b.dataset.col; press('[data-col]', b); } if (b.dataset.sz) { sz = +b.dataset.sz; press('[data-sz]', b); }
  if (b.dataset.sh && b.dataset.sh !== sheet) { keep(); sheet = b.dataset.sh; press('[data-sh]', b); $('ghost').classList.toggle('off', sheet !== 'bos'); paper(); dirty = false; }
};
$('undo').onclick = () => { const p = undo.pop(); if (p) g.putImageData(p, 0, 0); }; $('wipe').onclick = () => { keep(); paper(); dirty = false; };

const PEG = $('pegt').innerHTML;
let wall = get('sergi', []), open = -1;
const show = (i) => { open = i; $('pic-img').src = wall[i]; $('pic-dl').href = wall[i]; $('pic').showModal(); };
function frames(fresh) {
  $('frames').innerHTML = wall.map((s, i) => `<button type="button" class="fr${fresh && i === 0 ? ' new' : ''}" data-i="${i}" aria-label="${_('Rəsm {0}, aç', wall.length - i)}">${PEG}<img src="${s}" width="800" height="600" alt=""></button>`).join('') + (wall.length < 6 ? `<div class="fr bosh">${PEG}${wall.length ? _('Növbəti rəsmin yeri') : _('İlk rəsmini çək, burada asılsın')}</div>` : '');
}
$('frames').onclick = (e) => { const b = e.target.closest('[data-i]'); if (b) show(+b.dataset.i); };
$('pic-dl').hidden = window.top !== window;
$('pic-del').onclick = () => { wall.splice(open, 1); set('sergi', wall); $('pic').close(); frames(); };
$('hang').onclick = () => {
  const c = document.createElement('canvas'); c.width = 800; c.height = 600; c.getContext('2d').drawImage(cv, 0, 0, 800, 600); wall = [c.toDataURL('image/jpeg', .82), ...wall].slice(0, 6); set('sergi', wall);
  frames(true); sfx.win(); const f = $('frames'); f.scrollIntoView({ block: 'center', behavior: MK.anim ? 'smooth' : 'auto' }); setTimeout(() => { const r = f.firstElementChild.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 3, 70); }, 700);
};
paper(); frames();
}
