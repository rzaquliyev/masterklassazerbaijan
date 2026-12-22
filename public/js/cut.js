/* CÜTÜNÜ TAP: yaddaş oyunu, tək və ya iki nəfərlə */
{
const { _, $, all, anim, sfx, soundBtn, burst, addStars, stars, fullscreen, replay } = MK, deck = $('deck'), pics = [...$('pics').content.children].map((s) => s.outerHTML), COL = ['#C43816', '#1F7A54', '#1F6FB2', '#7650C6', '#B8327A', '#A86400', '#171B2B', '#2B7F8C', '#D0342C', '#5B7F1F'];
const S = { cut: 6, iki: false, novbe: 0, xal: [0, 0], ac: [], gedis: 0, bas: false };
const say = (h, p) => { $('say-h').textContent = h; $('say-p').textContent = p; };
const mix = (a) => { for (let i = a.length - 1; i; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const head = () => { $('lv').textContent = S.iki ? `${S.xal[0]} : ${S.xal[1]}` : _('Gediş {0}', S.gedis); $('st').textContent = stars(); say(S.iki ? _('{0}-ci oyunçu', S.novbe + 1) : _('Eyni ikisini tap'), S.iki ? _('Cüt tapan yenə oynayır.') : _('Kartları yadda saxla, az gedişlə bitir.')); };
function begin() {
  Object.assign(S, { novbe: 0, xal: [0, 0], ac: [], gedis: 0, bas: false }); const n = S.cut * 2, [a, b] = { 8: [4, 2], 12: [4, 3], 20: [5, 4] }[n]; deck.style.cssText = `--a:${a};--b:${b}`;
  deck.innerHTML = mix([...Array(S.cut).keys()].flatMap((i) => [i, i])).map((p, i) => `<button type="button" class="cc" data-p="${p}" style="--i:${i}" aria-label="${_('Kart {0}, bağlı', i + 1)}"><span class="f"></span><span class="b" style="color:${COL[p]}">${pics[p]}</span></button>`).join(''); head(); if (over.open) over.close();
}
deck.onclick = (e) => {
  const c = e.target.closest('.cc'); if (!c || S.bas || c.classList.contains('up')) return; c.classList.add('up'); c.setAttribute('aria-label', _('Kart {0}, şəkil {1}', +c.style.getPropertyValue('--i') + 1, +c.dataset.p + 1)); sfx.step(); S.ac.push(c); if (S.ac.length < 2) return;
  const [a, b] = S.ac; S.ac = []; S.gedis++; S.bas = true;
  if (a.dataset.p === b.dataset.p) setTimeout(() => { S.bas = false; S.xal[S.novbe]++; sfx.pop(); a.classList.add('ok'); b.classList.add('ok'); head(); if (all('.cc:not(.ok)').length === 0) setTimeout(end, 700); }, 380);
  else setTimeout(() => { S.bas = false; for (const c of [a, b]) { c.classList.remove('up'); c.setAttribute('aria-label', _('Kart {0}, bağlı', +c.style.getPropertyValue('--i') + 1)); } if (S.iki) S.novbe ^= 1; head(); }, 950);
};
const over = $('over'), card = $('card'), open = (h) => { card.innerHTML = h; over.showModal(); };
const pick = `<fieldset class="pick"><legend class="vh">${_('Kim oynayır')}</legend><label><input type="radio" name="kim" value="0" checked><span>${_('Tək')}</span></label><label><input type="radio" name="kim" value="1"><span>${_('İki nəfər')}</span></label></fieldset><fieldset class="pick"><legend class="vh">${_('Çətinlik')}</legend>${[[4, _('Asan')], [6, _('Orta')], [10, _('Çətin')]].map(([v, t]) => `<label><input type="radio" name="cut" value="${v}" ${v === 6 ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset><button class="gb main" data-a>${_('Başla')}</button>`;
function end() {
  const u = S.gedis <= S.cut * 1.6 ? 3 : S.gedis <= S.cut * 2.3 ? 2 : 1, [x, y] = S.xal; addStars(u); $('st').textContent = stars(); sfx.win(); burst(innerWidth / 2, innerHeight * .4, 110);
  setTimeout(() => open(`<div class="big-stars" role="img" aria-label="${_('{0} ulduz', u)}">${[0, 1, 2].map((i) => `<svg viewBox="0 0 24 24" class="${i < u ? 'on' : ''}" style="--i:${i}"><use href="#s-star"/></svg>`).join('')}</div><h2>${S.iki ? x === y ? _('Heç-heçə!') : _('{0}-ci oyunçu qalib gəldi!', x > y ? 1 : 2) : _('Hamısını tapdın!')}</h2><p>${_('{0} gedişə bitdi.', S.gedis)} ${_('+{0} ulduz.', u)}</p>${pick}`), 700);
}
card.addEventListener('click', (e) => { if (!e.target.closest('[data-a]')) return; S.iki = card.querySelector('[name=kim]:checked').value === '1'; S.cut = +card.querySelector('[name=cut]:checked').value; sfx.pick(); begin(); });
$('b1').onclick = begin; $('fs').onclick = fullscreen; soundBtn($('ses')); begin(); open(`<h2>${_('Cütünü tap')}</h2><p>${_('İki kart aç. Şəkillər eynidirsə, cüt sənindir.')}</p>${pick}`);
}
