/* QALEREYA: hər qovluq kağız qovluq kimi görünür, #q-12 ünvanı ilə açılır. Fotolar paneldən gəlir (js/qalereya-data.js) */
{
const { $, all, esc, icon, watch } = MK, AY = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'];
const BOYA = [['#FFC9C2', '#F59A90'], ['#C9E3FB', '#8FC0EC'], ['#FFE29B', '#F3BE4B'], ['#D9CBF8', '#AE94E8'], ['#BFE8DB', '#7CC5AF'], ['#FFD2B3', '#F2A26C']], QRUP = { bayram: ['Bayramlar', '#E0527A'], mekan: ['Məkanlar', '#3E9BE0'] };
const tarix = (d) => (d ? `${+d.slice(8)} ${AY[d.slice(5, 7) - 1]} ${d.slice(0, 4)}` : ''), izah = (q) => [tarix(q.tarix), `${q.foto.length} foto`].filter(Boolean).join(', '), nis = (k) => `<span style="color:${QRUP[k][1]};display:contents">${$('q-ic').content.querySelector(`[data-i=${k}]`).innerHTML}</span>`;
const qrup = Object.keys(QRUP).map((k) => [k, QALEREYA.filter((q) => q.qrup === k)]).filter(([, l]) => l.length), brush = document.querySelector('.qh .brush').outerHTML; let n = 0;

/* Qovluqların siyahısı */
$('q-p').textContent = qrup.length ? 'Qovluğa toxunun, həmin günün fotoları açılsın.' : 'İlk fotolar tezliklə burada olacaq. O vaxta qədər Instagram səhifəmizə baxın.';
$('q-k').innerHTML = !qrup.length ? '<a class="btn coral" href="https://instagram.com/masterklassazerbaijan" target="_blank" rel="noopener">Instagram-a bax</a>' : qrup.length > 1 ? qrup.map(([k]) => `<a class="btn line" href="#${k}">${nis(k)}${QRUP[k][0]}</a>`).join('') : '';
$('q-s').innerHTML = qrup.map(([k, l]) => `<section class="qg" id="${k}" aria-labelledby="h-${k}"><div class="qg-h">${nis(k)}<h2 id="h-${k}" class="keep">${QRUP[k][0]}</h2></div>${brush}<ul class="qg-l" data-in>${l.map((q, i) => { const [c, t] = BOYA[n++ % 6], f = q.foto.slice(0, 3); return `<li style="--i:${i}"><a class="qv" href="#q-${q.id}" style="--c:${c};--t:${t}">${f.map((x, j) => `<img src="${esc(x.k)}" loading="lazy" alt="" style="--x:${f.length === 1 ? 0 : [0, -1, 1][j]};--d:${j ? 1 : 0};z-index:${j ? 0 : 1}">`).join('')}<span><b>${esc(q.ad)}</b><small>${izah(q)}</small></span></a></li>`; }).join('')}</ul></section>`).join('');
/* Yuxarıda hər qovluqdan bir foto */
{ const f = QALEREYA.map((q) => q.foto[0]).slice(0, 3); if (f.length > 1) { $('q-b').innerHTML = f.map((x, i) => `<img src="${esc(x.b)}" alt="" style="--x:${i - (f.length - 1) / 2};--i:${i}">`).join(''); $('q-b').hidden = false; } else if (!f.length) { $('q-b').innerHTML = [['bayram', 0], ['foto', 2], ['mekan', 1]].map(([x, c], i) => `<i style="--x:${i - 1};--i:${i};background:${BOYA[c][0]};color:${BOYA[c][1]}">${$('q-ic').content.querySelector(`[data-i=${x}]`).innerHTML}</i>`).join(''); $('q-b').hidden = false; document.querySelector('.q-sil').hidden = true; } }

/* Açıq qovluq */
let acq = null, k = 0, yer = 0; const ist = [$('ql'), $('q-s')];
function ac() {
  const q = QALEREYA.find((x) => `#q-${x.id}` === location.hash), evvel = acq; acq = q || null; if (q === evvel) return;
  if (!evvel && q) yer = goster.y; ist.forEach((e) => { e.hidden = !!q; }); $('qa').hidden = !q; document.title = `${q ? q.ad : 'Qalereya'} | Masterklass Azerbaijan`;
  if (!q) { if (evvel && !/^#(bayram|mekan)$/.test(location.hash)) { scrollTo({ top: yer, behavior: 'instant' }); document.querySelector(`[href="#q-${evvel.id}"]`)?.focus({ preventScroll: true }); } return; }
  $('qa-h').textContent = q.ad; $('qa-p').textContent = izah(q); $('divar').innerHTML = q.foto.map((f, i) => `<button type="button" data-f="${i}" style="--o:${(f.en / f.hund).toFixed(3)}" aria-label="${i + 1}-ci fotonu böyüt"><img src="${esc(f.k)}" loading="lazy" alt=""></button>`).join('');
  scrollTo({ top: 0, behavior: 'instant' }); if (evvel !== null || goster.y) $('qa-h').focus({ preventScroll: true });
}
const goster = { y: 0 }; addEventListener('scroll', () => { if (!acq) goster.y = scrollY; }, { passive: true });
addEventListener('hashchange', ac); document.querySelector('.qv-g').onclick = (e) => { e.preventDefault(); history.pushState(null, '', location.pathname + location.search); ac(); }; addEventListener('popstate', ac); ac(); watch();

/* Böyük baxış: ox düymələri, sürüşdürmə, Esc */
const d = $('isiq'), im = $('i-img'), foto = (i) => {
  k = i; const f = acq.foto[k]; im.width = f.en; im.height = f.hund; im.src = f.b; im.alt = `${acq.ad}, ${k + 1}-ci foto`; $('i-p').textContent = `${k + 1} / ${acq.foto.length}`; $('i-e').hidden = !k; $('i-n').hidden = k === acq.foto.length - 1;
  for (const j of [k + 1, k - 1]) if (acq.foto[j]) new Image().src = acq.foto[j].b;
}, get = (n) => acq.foto[k + n] && foto(k + n);
$('divar').onclick = (e) => { const b = e.target.closest('[data-f]'); if (b) { foto(+b.dataset.f); d.showModal(); } };
$('i-e').onclick = () => get(-1); $('i-n').onclick = () => get(1); d.addEventListener('keydown', (e) => { const n = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (n) { e.preventDefault(); get(n); } });
d.addEventListener('close', () => { im.removeAttribute('src'); $('divar').querySelector(`[data-f="${k}"]`)?.focus(); });
let x0 = null, y0 = 0, surus = false; d.addEventListener('click', (e) => { if (surus && e.target === d) e.stopImmediatePropagation(); surus = false; }, true); d.addEventListener('pointerdown', (e) => { x0 = e.isPrimary ? e.clientX : null; y0 = e.clientY; }); d.addEventListener('pointercancel', () => { x0 = null; });
d.addEventListener('pointerup', (e) => { if (x0 === null) return; const x = e.clientX - x0; x0 = null; surus = Math.abs(x) > 10; if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(e.clientY - y0) * 1.4 && (visualViewport?.scale || 1) < 1.05) get(x < 0 ? 1 : -1); });
}
