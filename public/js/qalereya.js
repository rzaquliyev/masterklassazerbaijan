/* QALEREYA: bütün fotolar bir divardadır, düymələr bayram və məkan üzrə süzür. Seçim ünvanda qalır: #bayram, #mekan, #q-12.
   Fotolar paneldəki qovluqlardan gəlir (js/qalereya-data.js) */
{
const { $, all, esc, anim } = MK, AY = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'];
const BOYA = [['#FFC9C2', '#F59A90'], ['#C9E3FB', '#8FC0EC'], ['#FFE29B', '#F3BE4B']], QRUP = { bayram: ['Bayramlar', '#E0527A'], mekan: ['Məkanlar', '#3E9BE0'] };
const tarix = (d) => (d ? `${+d.slice(8)} ${AY[d.slice(5, 7) - 1]} ${d.slice(0, 4)}` : ''), nis = (k) => $('q-ic').content.querySelector(`[data-i=${k}]`).innerHTML;
const F = QALEREYA.flatMap((q) => q.foto.map((f) => ({ ...f, q }))), say = (k) => F.filter((f) => f.q.qrup === k).length, qrup = Object.keys(QRUP).filter(say);

/* Yuxarı hissə */
$('q-p').textContent = QALEREYA.length > 1 ? 'Bayramı və ya məkanı seçin, yalnız o günün fotoları qalsın.' : F.length ? 'Fotoya toxunun, böyük açılsın.' : 'İlk fotolar tezliklə burada olacaq. O vaxta qədər Instagram səhifəmizə baxın.';
if (!F.length) $('q-k').innerHTML = '<a class="btn coral" href="https://instagram.com/masterklassazerbaijan" target="_blank" rel="noopener">Instagram-a bax</a>';
{
  const u = [...new Map([...QALEREYA.map((q) => q.foto[0]), ...F].map((f) => [f.b, f])).values()].slice(0, 3);
  $('q-b').innerHTML = F.length ? (u.length > 1 ? u.map((x, i) => `<img src="${esc(x.b)}" alt="" style="--x:${i - (u.length - 1) / 2};--i:${i}">`).join('') : '') : [['bayram', 0], ['foto', 2], ['mekan', 1]].map(([x, c], i) => `<i style="--x:${i - 1};--i:${i};background:${BOYA[c][0]};color:${BOYA[c][1]}">${nis(x)}</i>`).join('');
  $('q-b').hidden = !$('q-b').innerHTML; document.querySelector('.q-sil').hidden = !F.length;
}

/* Süzgəc: birinci sıra qrup, ikinci sıra həmin qrupdakı bayramlar və ya məkanlar */
let sec = null, gor = []; const tek = qrup.length === 1 ? qrup[0] : ''; $('qf-a').hidden = !!tek; // bir qrup varsa, yalnız adlar görünür
$('qf').hidden = QALEREYA.length < 2;
$('qf-a').innerHTML = [['', 'Hamısı', '#E9A21B', F.length, 'hami'], ...qrup.map((k) => [k, ...QRUP[k], say(k), k])].map(([k, t, c, n, i]) => `<button type="button" data-k="${k}" style="--c:${c}">${nis(i)}${t}<small>${n}</small></button>`).join('');
$('divar').innerHTML = F.map((f, i) => `<button type="button" data-f="${i}" style="--o:${(f.en / f.hund).toFixed(3)}" aria-label="${esc(f.q.ad)}, fotonu böyüt"><img src="${esc(f.k)}" loading="lazy" alt=""></button>`).join('');
const kart = all('#divar button'), uygun = (f) => !sec || f.q.qrup === sec || sec === `q-${f.q.id}`;
function suz(yeni, ilk) {
  const q = QALEREYA.find((x) => `q-${x.id}` === yeni); if (!q && !qrup.includes(yeni)) yeni = ''; if (yeni === sec) return; sec = yeni; const k = q ? q.qrup : yeni || tek;
  all('#qf-a button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === k));
  const l = k ? QALEREYA.filter((x) => x.qrup === k) : []; if ($('qf-b').dataset.k !== k) { $('qf-b').dataset.k = k; $('qf-b').innerHTML = l.length > 1 ? l.map((x, i) => `<button type="button" data-k="q-${x.id}" style="--i:${i}">${esc(x.ad)}</button>`).join('') : ''; }
  all('#qf-b button').forEach((b) => { const o = b.dataset.k === sec; b.setAttribute('aria-pressed', o); if (o) $('qf-b').scrollTo({ left: b.offsetLeft - $('qf-b').offsetLeft - 60, behavior: ilk ? 'instant' : 'smooth' }); });
  /* Qalan fotolar yeni yerinə sürüşür, yeniləri böyüyərək gəlir */
  const ekran = (r) => r.bottom > -200 && r.top < innerHeight + 200, evvel = new Map(); if (anim && !ilk) kart.forEach((b) => { if (!b.hidden) { const r = b.getBoundingClientRect(); if (ekran(r)) evvel.set(b, r); } });
  gor = F.filter(uygun); kart.forEach((b, i) => { b.hidden = !uygun(F[i]); }); $('qf-p').textContent = `${gor.length} foto`;
  if (ilk) return; const d = document.querySelector('.qd'); if (d.getBoundingClientRect().top < 0) d.scrollIntoView({ behavior: 'instant' });
  if (!anim) return; let n = 0;
  for (const b of kart) {
    if (b.hidden) continue; const r = b.getBoundingClientRect(); if (r.top > innerHeight + 200) break; if (!ekran(r)) continue; const e = evvel.get(b);
    b.getAnimations().forEach((a) => a.cancel());
    if (e) b.animate([{ transformOrigin: '0 0', transform: `translate(${e.left - r.left}px,${e.top - r.top}px) scale(${e.width / r.width},${e.height / r.height})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.22,1,.36,1)' });
    else b.animate([{ opacity: 0, transform: 'scale(.86)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: Math.min(n++, 8) * 35, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
  }
}
const unvan = () => decodeURIComponent(location.hash.slice(1));
$('qf').onclick = (e) => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k === sec && sec.startsWith('q-') ? $('qf-b').dataset.k : b.dataset.k; /* ikinci toxunuş seçimi götürür */ suz(k); history.replaceState(null, '', location.pathname + location.search + (k ? `#${k}` : '')); };
addEventListener('hashchange', () => suz(unvan())); suz(unvan(), true); if (sec) document.querySelector('.qd').scrollIntoView({ behavior: 'instant' });

/* Böyük baxış yalnız süzülən fotolar arasında gedir: ox düymələri, sürüşdürmə, Esc */
const d = $('isiq'), im = $('i-img'); let k = 0; const foto = (i) => {
  k = i; const f = gor[k]; im.width = f.en; im.height = f.hund; im.src = f.b; im.alt = `${f.q.ad}, foto`; $('i-p').textContent = `${[f.q.ad, tarix(f.q.tarix)].filter(Boolean).join(', ')}\n${k + 1} / ${gor.length}`; $('i-e').hidden = !k; $('i-n').hidden = k === gor.length - 1;
  for (const j of [k + 1, k - 1]) if (gor[j]) new Image().src = gor[j].b;
}, get = (n) => gor[k + n] && foto(k + n);
$('divar').onclick = (e) => { const b = e.target.closest('[data-f]'); if (b) { foto(gor.indexOf(F[b.dataset.f])); d.showModal(); } };
$('i-e').onclick = () => get(-1); $('i-n').onclick = () => get(1); d.addEventListener('keydown', (e) => { const n = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (n) { e.preventDefault(); get(n); } });
d.addEventListener('close', () => { im.removeAttribute('src'); kart[F.indexOf(gor[k])]?.focus(); });
let x0 = null, y0 = 0, surus = false; d.addEventListener('click', (e) => { if (surus && e.target === d) e.stopImmediatePropagation(); surus = false; }, true); d.addEventListener('pointerdown', (e) => { x0 = e.isPrimary ? e.clientX : null; y0 = e.clientY; }); d.addEventListener('pointercancel', () => { x0 = null; });
d.addEventListener('pointerup', (e) => { if (x0 === null) return; const x = e.clientX - x0; x0 = null; surus = Math.abs(x) > 10; if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(e.clientY - y0) * 1.4 && (visualViewport?.scale || 1) < 1.05) get(x < 0 ? 1 : -1); });
}
