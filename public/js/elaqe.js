/* ƏLAQƏ: fırça yolu çəkir, ata ilə qızı yol boyu gedir. Dayanacağa toxunanda ora qayıdırlar. */
{
const { _, $, all, anim, wa, replay, clamp, sfx, burst } = MK, box = $('yol'), svg = $('route'), [a, b] = all('path.r-a,path.r-b', svg), tip = svg.querySelector('.tip'), walk = $('walk'), stops = all('.stop');
let L = 0, at = [], pos = 0, raf = 0, seen = false;
function lay() {
  const r = box.getBoundingClientRect(), big = innerWidth > 1180, c = stops.map((s, i) => { const q = (s.querySelector('span') || s.querySelector('img')).getBoundingClientRect(), k = i === 3 ? .5 : .5; return [q.left - r.left + q.width * k, q.top - r.top + q.height * (i === 3 ? .62 : .5)]; });
  const P = [big ? [-60, c[0][1] + 60] : [-40, c[0][1] + 10], ...c]; let d = `M${P[0]}`; const cum = [];
  for (let i = 0; i < P.length - 1; i++) { const p = P[i - 1] || P[i], q = P[i], s = P[i + 1], e = P[i + 2] || s; d += `C${q[0] + (s[0] - p[0]) / 5} ${q[1] + (s[1] - p[1]) / 5 + (big && i ? 60 : 0)} ${s[0] - (e[0] - q[0]) / 5} ${s[1] - (e[1] - q[1]) / 5} ${s}`; a.setAttribute('d', d); cum.push(a.getTotalLength()); }
  b.setAttribute('d', d); L = cum.at(-1); at = cum; const w = big ? innerWidth * .031 : 30; a.style.strokeWidth = w * 1.5; b.style.strokeWidth = w; a.style.strokeDasharray = b.style.strokeDasharray = `${L} ${L}`; put();
}
let far = 0;
function put() {
  far = Math.max(far, pos); a.style.strokeDashoffset = b.style.strokeDashoffset = L - far * L;
  const q = a.getPointAtLength(clamp(pos) * L), t = a.getPointAtLength(far * L), h = walk.offsetHeight || 160, w = walk.offsetWidth;
  tip.setAttribute('transform', `translate(${t.x} ${t.y}) scale(${innerWidth > 1180 ? innerWidth / 1100 : .8})`); tip.style.opacity = far > .985 || far < .01 ? 0 : 1;
  const end = clamp((pos - .86) / .14), sway = Math.sin(pos * L / 16) * 2.6 * (raf ? 1 : 0); walk.style.transform = `translate(${q.x - w / 2 - end * w * (innerWidth > 1180 ? 1.35 : 1.05)}px,${q.y - h * .93 + end * h * .5}px) rotate(${sway}deg)`;
  stops.forEach((s, i) => s.classList.toggle('wait', anim && far * L < at[i] - 40));
}
function go(to, T) {
  cancelAnimationFrame(raf); if (!anim) { pos = far = to; return put(); } const from = pos, t0 = performance.now();
  const f = (t) => { const u = clamp((t - t0) / T); pos = from + (to - from) * (u < .5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2); if (u < 1) { raf = requestAnimationFrame(f); put(); } else { raf = 0; put(); if (to === 1 && !seen) { seen = true; const r = stops[3].getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height * .4, 70); } } };
  raf = requestAnimationFrame(f);
}
stops.forEach((s, i) => { s.onclick = () => { sfx.step(); go(i === 3 ? 1 : at[i] / L, 1100); }; });
const start = () => { lay(); go(1, 5200); }; addEventListener('resize', lay); if (walk.complete) start(); else walk.onload = start; document.fonts?.ready.then(lay);
if (IS_SAATI) { $('saat').hidden = false; $('saat').textContent = _('İş saatları: {0}', IS_SAATI); }
$('sor').oninput = () => { $('s-e').textContent = ''; $('s-t').removeAttribute('aria-invalid'); $('s-wa').hidden = true; };
$('sor').onsubmit = (e) => { e.preventDefault(); const t = $('s-t').value.trim(), ad = $('s-ad').value.trim(); if (!t) { $('s-e').textContent = _('Sualınızı yazın.'); $('s-t').setAttribute('aria-invalid', true); return $('s-t').focus(); } $('s-wa').href = wa(`${ad ? _('Salam! Mən {0}.', ad) : _('Salam!')}\n${_('Sualın mövzusu')}: ${$('s-m').value}\n${t}`); $('s-wa').hidden = false; if (anim) replay($('sor'), 'sent'); $('s-wa').focus(); };
}
