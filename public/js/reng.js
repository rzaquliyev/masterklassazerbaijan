/* RƏNG DUELİ: boya kimi qarışdırma. Hədəf rəng həmişə eyni damcılardan yaranır, ona görə 100% mümkündür. */
{
const { _, dil, $, anim, sfx, soundBtn, burst, addStars, stars, fullscreen, replay } = MK, bowl = $('bowl');
const P = [[_('Qırmızı'), '#E8392F'], [_('Sarı'), '#FFD91F'], [_('Mavi'), '#1F5FD0'], [_('Ağ'), '#FFFFFF']], MAX = 8;
/* Boya küpü: künclərdə saf boyalar və onların qarışığı (qırmızı+sarı=narıncı, sarı+mavi=yaşıl...) */
const K = [[255, 255, 255], [31, 95, 208], [255, 217, 31], [58, 160, 78], [232, 57, 47], [116, 48, 140], [245, 130, 32], [74, 48, 36]];
function mix(d) {
  const [r, y, b, w] = d, m = Math.max(r, y, b), T = r + y + b + w; if (!T) return null; if (!m) return [255, 255, 255];
  const v = [r / m, y / m, b / m], s = ((r + y + b) / T) ** .8;
  return [0, 1, 2].map((c) => { let o = 0; for (let i = 0; i < 8; i++) o += K[i][c] * (i & 4 ? v[0] : 1 - v[0]) * (i & 2 ? v[1] : 1 - v[1]) * (i & 1 ? v[2] : 1 - v[2]); return Math.round(255 + (o - 255) * s); });
}
const lab = (c) => { let [r, g, b] = c.map((v) => { v /= 255; return v > .04045 ? ((v + .055) / 1.055) ** 2.4 : v / 12.92; }); const f = (t) => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116, x = f((r * .4124 + g * .3576 + b * .1805) / .9505), y = f(r * .2126 + g * .7152 + b * .0722), z = f((r * .0193 + g * .1192 + b * .9505) / 1.089); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
const near = (a, b) => { const p = lab(a), q = lab(b); return Math.max(0, Math.round(100 - Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]))); };
const css = (c) => `rgb(${c})`, R = [[[1, 1, 0, 0], [0, 1, 1, 0], [1, 0, 1, 0]], [[1, 0, 0, 1], [0, 0, 1, 1], [1, 1, 0, 1], [0, 1, 1, 1]], [[2, 1, 0, 0], [1, 2, 0, 0], [0, 2, 1, 0], [0, 1, 2, 0], [2, 0, 1, 0]], [[2, 1, 0, 1], [0, 1, 2, 2], [1, 0, 2, 2], [1, 0, 0, 3], [0, 2, 1, 2]], [[1, 1, 1, 0], [2, 2, 1, 1], [1, 2, 1, 1], [2, 1, 1, 2]]];
const S = { raund: 0, d: [0, 0, 0, 0], iz: [], hedef: null, cem: 0, bitdi: false };
bowl.innerHTML = `<ellipse cx="300" cy="560" rx="210" ry="22" fill="#171B2B" opacity=".12"/><circle cx="300" cy="300" r="258" fill="#fff"/><circle cx="300" cy="300" r="258" fill="none" stroke="#D9CDBF" stroke-width="10"/><clipPath id="bc"><circle cx="300" cy="300" r="226"/></clipPath><circle cx="300" cy="300" r="226" fill="#F3ECE4"/><g clip-path="url(#bc)"><g id="blob"><path id="pt" d="M300 90c110-18 214 70 208 186-4 60 30 104-34 168-66 66-150 70-226 50-92-24-158-96-156-196 4-116 96-190 208-208z" opacity="0"/><path id="sw" d="M196 300c10-70 90-110 158-76 58 30 60 110 4 138-44 22-94-6-88-50 6-34 50-40 62-12" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" opacity="0"/></g><g id="fall"></g></g><g id="tg"><circle cx="486" cy="112" r="96" fill="#fff"/><circle id="tc" cx="486" cy="112" r="80"/><rect x="430" y="204" width="112" height="44" rx="22" fill="#fff"/><text x="486" y="236" text-anchor="middle" font-family="Quicksand,sans-serif" font-weight="700" font-size="28" fill="#171B2B">${_('Hədəf')}</text></g>`;
$('drops').innerHTML = P.map(([a, c], i) => `<button type="button" data-p="${i}"><i style="background:${c}"></i>${a}<b>0</b></button>`).join('');
const say = (h, p) => { $('say-h').textContent = h; $('say-p').textContent = p; };
function paint() {
  const c = mix(S.d), n = S.d.reduce((a, b) => a + b), p = $('pt'); p.style.transition = anim ? 'fill .5s,opacity .3s' : ''; p.setAttribute('opacity', c ? 1 : 0); if (c) p.style.fill = css(c); $('sw').setAttribute('opacity', c ? .28 : 0);
  document.querySelectorAll('#drops b').forEach((b, i) => { b.textContent = S.d[i]; }); document.querySelectorAll('#drops button').forEach((b) => { b.disabled = S.bitdi || n >= MAX; });
  $('b1').disabled = $('b2').disabled = S.bitdi || !n; $('go').disabled = !n; $('lv').textContent = _('Rəng {0} / 5', S.raund + 1); $('st').textContent = stars();
}
function next() { S.d = [0, 0, 0, 0]; S.iz = []; S.bitdi = false; const a = R[S.raund]; S.hedef = a[Math.random() * a.length | 0]; $('tc').style.fill = css(mix(S.hedef)); $('go').textContent = _('Yoxla'); say(_('Bu rəngi tap'), S.raund ? ['', _('Ağ boya rəngi açır.'), _('Bir rəngdən iki damcı lazım ola bilər.'), _('Çox açıq rənglərdə ağ daha çoxdur.'), _('Son rəng: üç boyanın hamısı lazımdır.')][S.raund] : _('İki boyanı qarışdır, dairədəki hədəfə bax.')); paint(); }
$('drops').onclick = (e) => { const b = e.target.closest('[data-p]'); if (!b || b.disabled) return; const i = +b.dataset.p; S.d[i]++; S.iz.push(i); sfx.pop(); const x = 200 + Math.random() * 200; if (anim) { $('fall').innerHTML = `<circle class="dr" cx="${x}" cy="260" r="30" fill="${P[i][1]}" stroke="#D9CDBF" stroke-width="${i === 3 ? 3 : 0}"/>`; replay($('blob'), 'stir'); setTimeout(() => { $('fall').textContent = ''; paint(); }, 270); } else paint(); };
$('b1').onclick = () => { S.d[S.iz.pop()]--; sfx.step(); paint(); }; $('b2').onclick = () => { S.d = [0, 0, 0, 0]; S.iz = []; sfx.put(); paint(); };
$('go').onclick = () => {
  if (S.bitdi) { S.raund++; if (S.raund < 5) return next(); return end(); }
  const v = near(mix(S.d), mix(S.hedef)), u = v >= 97 ? 3 : v >= 88 ? 2 : v >= 74 ? 1 : 0; S.bitdi = true; S.cem += u; addStars(u); paint();
  const a = P.map(([n], i) => S.hedef[i] ? _('{0} {1}', S.hedef[i], n.toLocaleLowerCase(dil)) : '').filter(Boolean).join(', '); say(_('{0}% uyğundur', v), `${[_('Bu dəfə alınmadı.'), _('Yaxındır!'), _('Çox yaxındır!'), _('Əla, eyni rəngdir!')][u]} ${u ? _('+{0} ulduz.', u) : ''} ${_('Hədəf')}: ${a}.`);
  $('go').textContent = S.raund < 4 ? _('Növbəti rəng') : _('Nəticə'); if (u) { sfx.win(); const r = bowl.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 24 * u); } else sfx.bad();
};
const over = $('over'), card = $('card'), open = (h) => { card.innerHTML = h; over.showModal(); };
const begin = () => { S.raund = 0; S.cem = 0; next(); over.close(); };
function end() { open(`<h2>${_('{0} ulduz topladın', S.cem)}</h2><p>${S.cem >= 12 ? _('Sən əsl rəng ustasısan!') : _('Bir də oyna, rənglər hər dəfə dəyişir.')}</p><button class="gb main" data-a>${_('Yenidən oyna')}</button><a class="gb" href="oyunlar.html">${_('Başqa oyunlar')}</a>`); }
card.addEventListener('click', (e) => e.target.closest('[data-a]') && begin()); over.addEventListener('close', () => { if (S.raund > 4) { S.raund = 0; S.cem = 0; next(); } });
$('fs').onclick = fullscreen; soundBtn($('ses')); next();
}
