/* MASTER-KLASSLAR: təqvim. Yeni tarix yazanda gün özü şəkillənir. */
{
const { $, all, esc, icon, gun, yas, siyahi, aciq, wa, replay, paint, anim } = MK;
const AY = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'İyun', 'İyul', 'Avqust', 'Sentyabr', 'Oktyabr', 'Noyabr', 'Dekabr'];
const HG = ['bazar', 'bazar ertəsi', 'çərşənbə axşamı', 'çərşənbə', 'cümə axşamı', 'cümə', 'şənbə'];
const bugun = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Baku' }).format(new Date()), ym = (d) => +d.slice(0, 4) * 12 + +d.slice(5, 7) - 1;
let sec = aciq[0] || siyahi[0], m = ym(sec?.tarix || bugun), yasi = 0;
const son = Math.max(...siyahi.map((t) => ym(t.tarix)), ym(bugun)), ilk = Math.min(ym(bugun), ...siyahi.map((t) => ym(t.tarix)));
const uygun = (t) => !yasi || (yasi >= t.yas[0] && yasi <= t.yas[1]);
function calendar() {
  const y = m / 12 | 0, a = m % 12, first = (new Date(Date.UTC(y, a, 1)).getUTCDay() + 6) % 7, days = new Date(Date.UTC(y, a + 1, 0)).getUTCDate();
  $('ay').textContent = `${AY[a]} ${y}`; $('ay-e').disabled = m <= ilk; $('ay-n').disabled = m >= son;
  $('gunler').innerHTML = '<i></i>'.repeat(first) + [...Array(days)].map((_, i) => {
    const d = `${y}-${String(a + 1).padStart(2, 0)}-${String(i + 1).padStart(2, 0)}`, g = siyahi.filter((x) => x.tarix === d), t = g.find(uygun) || g[0];
    return t ? `<button type="button" class="day${t.kecib ? ' old' : ''}${uygun(t) ? '' : ' no'}" data-d="${d}" aria-pressed="${sec?.tarix === d}" aria-label="${gun(d)}, ${esc(g.map((x) => x.ad).join(', '))}${t.kecib ? ', keçirilib' : ''}"><img src="${esc(t.sekil)}" alt=""><span>${i + 1}</span>${g.length > 1 ? `<em>${g.length}</em>` : ''}</button>` : `<span class="${d === bugun ? 'bu' : ''}"${d === bugun ? ' title="Bu gün"' : ''}>${i + 1}</span>`;
  }).join('');
}
function show(first) {
  const t = sec; if (!t) { $('ev').innerHTML = `<h2>Yeni tarixlər tezliklə</h2><p>Tarix açılanda sizə yazaq?</p><a class="btn coral" href="${esc(wa('Salam! Yeni master-klass tarixləri açılanda mənə yazın.'))}" target="_blank" rel="noopener">WhatsApp-da yaz${icon('go')}</a>`; return; }
  const ayni = siyahi.filter((x) => x.tarix === t.tarix), w = HG[new Date(`${t.tarix}T00:00Z`).getUTCDay()];
  $('ev').innerHTML = `${ayni.length > 1 ? `<div class="eyni">${ayni.map((x) => `<button type="button" data-id="${x.id}" aria-pressed="${x === t}">${x.saat ? `${x.saat} ` : ''}${esc(x.ad)}</button>`).join('')}</div>` : ''}<span class="date" style="--c:${esc(t.reng)}">${icon('cal')}${gun(t.tarix)}, ${w}${t.saat ? `, ${t.saat}` : ''}</span><h2>${esc(t.ad)}</h2><p>${esc(t.metn)}</p><div class="bt"><div class="fx"><span><b>${t.yas[0]}–${t.yas[1]}</b>yaş</span><span><b>${t.qiymet}&nbsp;AZN</b>bir uşaq</span></div>${t.kecib ? '<b>Keçirilib</b>' : `<button class="btn coral" type="button" data-open="${t.id}">${t.qalan === 0 ? 'Gözləmə siyahısı' : 'Yazıl'}${icon('go')}</button>`}</div>${!t.kecib && t.qalan != null && t.qalan <= 5 ? `<p class="qalan">${t.qalan ? `${t.qalan} yer qalıb` : 'Yerlər dolub'}</p>` : ''}`;
  if (!first) replay($('ev'), 'swap');
  if (first) { const i = document.querySelector('#pic img'); i.src = t.boyuk; i.alt = t.ad; $('pic').dataset.now = t.boyuk; } else paint($('pic'), t.boyuk, t.ad);
}
$('gunler').onclick = (e) => { const b = e.target.closest('.day'); if (!b) return; { const g = siyahi.filter((t) => t.tarix === b.dataset.d); sec = g.find(uygun) || g[0]; } all('.day').forEach((x) => x.setAttribute('aria-pressed', x === b)); show(); };
$('ev').addEventListener('click', (e) => { const b = e.target.closest('.eyni button'); if (b) { sec = siyahi.find((t) => t.id == b.dataset.id); show(); } });
$('ay-e').onclick = () => { m--; calendar(); }; $('ay-n').onclick = () => { m++; calendar(); };
$('yaslar').innerHTML = `<button type="button" data-y="0" aria-pressed="true">Hamısı</button>${[4, 5, 6, 7, 8, 9, 10, 11, 12].map((y) => `<button type="button" data-y="${y}" aria-pressed="false" aria-label="${y} yaş">${y}</button>`).join('')}`;
$('yaslar').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; yasi = +b.dataset.y; all('#yaslar button').forEach((x) => x.setAttribute('aria-pressed', x === b)); if (sec && !uygun(sec)) { const t = aciq.find(uygun); if (t) { sec = t; m = ym(t.tarix); show(); } } calendar(); };
$('fan').onclick = (e) => {
  const b = e.target.closest('button'); if (!b) return; const t = aciq.find((x) => x.ev === b.dataset.ev);
  if (t) { sec = t; m = ym(t.tarix); yasi = 0; all('#yaslar button').forEach((x, i) => x.setAttribute('aria-pressed', !i)); calendar(); scrollTo({ top: innerWidth > 1180 ? 0 : $('pic').getBoundingClientRect().top + scrollY - 90, behavior: anim ? 'smooth' : 'auto' }); setTimeout(show, anim ? 450 : 0); }
  else $('fan-m').innerHTML = `${EVLER[b.dataset.ev]} üzrə yaxın tarix hələ yoxdur. <a href="${esc(wa(`Salam! ${EVLER[b.dataset.ev]} master-klassının tarixi açılanda mənə yazın.`))}" target="_blank" rel="noopener">WhatsApp-da yazın, xəbər verək.</a>`;
};
calendar(); show(true);
}
