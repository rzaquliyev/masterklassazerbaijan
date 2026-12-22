/* HAQQIMIZDA: aşağı çəkdikcə şəkil üstündən boyanır, suallar yazışma kimi cavablanır (suallar js/data.js faylındadır) */
{
const { _, $, all, anim, esc, wa, paint } = MK, box = $('st-p'), arts = all('.st-t article'), dots = all('.st-d li'); let on = -1;
box.dataset.now = arts[0].dataset.src;
const step = () => {
  const y = innerWidth > 1180 ? innerHeight * .55 : innerHeight * .78; let k = 0; arts.forEach((a, i) => { if (a.getBoundingClientRect().top < y) k = i; });
  if (k === on) return; on = k; arts.forEach((a, i) => a.classList.toggle('on', i === k)); dots.forEach((d, i) => d.classList.toggle('on', i === k)); paint(box, arts[k].dataset.src, arts[k].querySelector('h2').textContent);
};
let raf = 0; addEventListener('scroll', () => { raf ||= requestAnimationFrame(() => { raf = 0; step(); }); }, { passive: true }); addEventListener('resize', step); step();
const Q = SUALLAR.filter(([, c]) => c), chat = $('chat'), add = (t, c = '') => { const d = document.createElement('div'); d.className = `bb ${c}`; d.textContent = t; chat.append(d); return d; };
$('qs').innerHTML = Q.map(([s], i) => `<button type="button" data-q="${i}">${esc(s)}</button>`).join('');
$('ch-wa').href = wa(_('Salam! Bir sualım var: ')); add(_('Salam! Sualı seçin, cavab verim.'));
$('qs').onclick = (e) => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; b.disabled = true; const [s, c] = Q[b.dataset.q]; add(s, 'me');
  if (!anim) return add(c); const d = add('', 'dots'); d.innerHTML = '<i style="--i:0"></i><i style="--i:1"></i><i style="--i:2"></i>'; if (innerWidth <= 1180) d.scrollIntoView({ block: 'center', behavior: 'smooth' });
  setTimeout(() => { d.remove(); add(c); }, 800);
};
}
