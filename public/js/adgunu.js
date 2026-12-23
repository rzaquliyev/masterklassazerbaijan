/* AD GÜNÜ: dəvətnamə. Şəkil ziyarətçinin öz cihazında yaranır, ad heç yerə göndərilmir. */
{
const { _, kok, AYG: AY, $, all, wa, clamp } = MK, cv = $('kart'), g = cv.getContext('2d'), W = 1080, H = 1350, F = 'Quicksand, sans-serif';
const T = [{ ad: _('Tort'), img: kok + 'img/tort-foto.webp', c: ['#F3E9FE', '#FFE3EA'], x: .345 }, { ad: _('Pizza'), img: kok + 'img/ev-metbex.webp', c: ['#FFF0E2', '#FFDFD6'], x: .5 }, { ad: _('Gil'), img: kok + 'img/ev-gil.webp', c: ['#FFF7DC', '#DDF3EB'], x: .5 }, { ad: _('Rəsm'), img: kok + 'img/ev-resm.webp', c: ['#E4F0FE', '#FFE4EE'], x: .5 }];
const S = { t: 0, yas: 7 }, pics = T.map((t) => { const i = new Image(); i.onload = () => draw(); i.src = t.img; return i; });
$('themes').innerHTML = T.map((t, i) => `<button type="button" data-t="${i}" aria-pressed="${!i}"><img src="${t.img}" width="200" height="120" alt="">${t.ad}</button>`).join('');
const star = (x, y, r, c, a = 0, w = 0) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); for (let i = 0; i < 10; i++) { const q = -Math.PI / 2 + i * Math.PI / 5, R = i % 2 ? r * .52 : r; g.lineTo(Math.cos(q) * R, Math.sin(q) * R); } g.closePath(); g.lineJoin = 'round'; if (w) { g.lineWidth = w; g.strokeStyle = c; g.stroke(); } else { g.fillStyle = c; g.fill(); } g.restore(); };
const fit = (t, x, y, max, size, col) => { let z = size; do { g.font = `700 ${z}px ${F}`; z -= 3; } while (g.measureText(t).width > max); g.fillStyle = col; g.fillText(t, x, y); };
function draw() {
  const t = T[S.t], im = pics[S.t], ad = $('bd-ad').value.trim(), d = $('bd-tarix').value, s = $('bd-saat').value;
  const bg = g.createLinearGradient(0, 0, W * .6, H); bg.addColorStop(0, t.c[0]); bg.addColorStop(1, t.c[1]); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // üstdə dalğalı kənarlı şəkil
  g.save(); g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, 560); g.bezierCurveTo(860, 690, 640, 520, 430, 610); g.bezierCurveTo(260, 680, 120, 640, 0, 570); g.closePath(); g.clip();
  if (im.complete && im.naturalWidth) { const k = Math.max(W / im.naturalWidth, 660 / im.naturalHeight), w = im.naturalWidth * k; g.drawImage(im, clamp(W / 2 - w * t.x, W - w, 0), 0, w, im.naturalHeight * k); } g.restore();
  star(120, 720, 34, '#F7C66B', -.2, 9); star(970, 740, 40, '#B79CF0', .2, 9); star(110, 1180, 30, '#F98A6E', .2, 8); star(985, 1130, 26, '#4FB89F', -.2, 8);
  g.lineCap = 'round'; g.lineWidth = 16; g.strokeStyle = '#FFCB45'; g.beginPath(); g.moveTo(60, 860); g.lineTo(98, 880); g.moveTo(52, 930); g.lineTo(96, 926); g.moveTo(1022, 880); g.lineTo(984, 902); g.stroke();
  g.textAlign = 'center'; g.fillStyle = '#171B2B'; fit(_('Səni ad günümə dəvət edirəm!'), W / 2, 760, 780, 50, '#171B2B');
  fit(ad || _('Uşağın adı'), W / 2, 900, 760, 138, ad ? '#C43816' : 'rgba(196,56,22,.35)');
  // fırça xətti
  g.fillStyle = '#FFC93C'; g.beginPath(); g.moveTo(330, 948); g.bezierCurveTo(480, 922, 640, 918, 752, 924); g.bezierCurveTo(640, 934, 500, 944, 380, 958); g.bezierCurveTo(350, 960, 330, 956, 330, 948); g.fill();
  const h = d ? `${+d.slice(8)} ${AY[d.slice(5, 7) - 1]}` : _('gün'), m = s || _('saat'); g.font = `700 58px ${F}`; const w1 = g.measureText(h).width + 96, w2 = g.measureText(m).width + 96, x0 = (W - w1 - w2 - 28) / 2;
  for (const [x, w, txt, c, on] of [[x0, w1, h, '#DD4A27', d], [x0 + w1 + 28, w2, m, '#7650C6', s]]) { g.globalAlpha = on ? 1 : .38; g.fillStyle = c; g.beginPath(); g.roundRect(x, 1002, w, 100, 50); g.fill(); g.fillStyle = '#fff'; g.fillText(txt, x + w / 2, 1072); g.globalAlpha = 1; }
  g.fillStyle = '#171B2B'; g.font = `700 42px ${F}`; g.fillText('Masterklass Azerbaijan', W / 2, 1190); g.font = `600 36px ${F}`; g.fillText(_('Metropark ƏTM, 7-ci mərtəbə'), W / 2, 1240);
  // yaş nişanı
  g.save(); g.translate(890, 590); g.rotate(.12); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 2, r = 118 + Math.sin(a * 12) * 7; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.fillStyle = '#FFC93C'; g.beginPath(); g.arc(0, 0, 98, 0, 7); g.fill(); g.fillStyle = '#171B2B'; g.font = `700 104px ${F}`; g.fillText(S.yas, 0, 26); g.font = `700 36px ${F}`; g.fillText(_('yaş ', S.yas).trim(), 0, 66); g.restore();
  $('n-yas').textContent = S.yas; $('bd-wa').href = wa(`${_('Salam! Ad günü tədbiri planlaşdırırıq.')}\n${ad ? _('Uşaq: {0}, {1} yaş', ad, S.yas) : _('Yaş: {0}', S.yas)}\n${_('Mövzu')}: ${t.ad}${d ? `\n${_('Gün')}: ${d.split('-').reverse().join('.')}` : ''}${s ? `\n${_('Saat')}: ${s}` : ''}\n${_('Boş vaxt varmı və qiymət necədir?')}`);
}
$('themes').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; S.t = +b.dataset.t; all('#themes button').forEach((x) => x.setAttribute('aria-pressed', x === b)); draw(); };
$('bd').addEventListener('click', (e) => { const b = e.target.closest('[data-n]'); if (b) { S.yas = clamp(S.yas + +b.dataset.d, 1, 14); draw(); } });
$('bd').oninput = draw; $('bd').onsubmit = (e) => e.preventDefault();
{ const n = new Date(); $('bd-tarix').min = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, 0)}-${String(n.getDate()).padStart(2, 0)}`; }
$('sk-dl').hidden = window.top !== window;
$('saxla').onclick = () => { if (!$('bd-ad').value.trim()) return $('bd-ad').focus(); draw(); const u = cv.toDataURL('image/jpeg', .92); $('sk-img').src = u; $('sk-dl').href = u; $('sk-dl').download = _('devetname.jpg'); $('sakla').showModal(); };
draw(); document.fonts?.load('700 90px Quicksand', 'ƏəşğıçЯя').then(draw, () => {});
}
