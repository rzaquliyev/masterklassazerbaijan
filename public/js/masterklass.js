/* MASTER-KLASSLAR: təqvim. Yeni tarix yazanda gün özü şəkillənir. */
{
const { _, AY, HG, $, all, esc, icon, gun, yas, siyahi, aciq, wa, replay, paint, anim } = MK;
const bugun = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Baku' }).format(new Date()), ym = (d) => +d.slice(0, 4) * 12 + +d.slice(5, 7) - 1;
let sec = aciq[0] || siyahi[0], m = ym(sec?.tarix || bugun), yasi = 0;
const son = Math.max(...siyahi.map((t) => ym(t.tarix)), ym(bugun)), ilk = Math.min(ym(bugun), ...siyahi.map((t) => ym(t.tarix)));
const uygun = (t) => !yasi || (yasi >= t.yas[0] && yasi <= t.yas[1]);
function calendar() {
  const y = m / 12 | 0, a = m % 12, first = (new Date(Date.UTC(y, a, 1)).getUTCDay() + 6) % 7, days = new Date(Date.UTC(y, a + 1, 0)).getUTCDate();
  $('ay').textContent = `${AY[a]} ${y}`; $('ay-e').disabled = m <= ilk; $('ay-n').disabled = m >= son;
  $('gunler').innerHTML = '<i></i>'.repeat(first) + [...Array(days)].map((x_, i) => {
    const d = `${y}-${String(a + 1).padStart(2, 0)}-${String(i + 1).padStart(2, 0)}`, g = siyahi.filter((x) => x.tarix === d), t = g.find(uygun) || g[0];
    return t ? `<button type="button" class="day${t.kecib ? ' old' : ''}${uygun(t) ? '' : ' no'}" data-d="${d}" aria-pressed="${sec?.tarix === d}" aria-label="${gun(d)}, ${esc(g.map((x) => x.ad).join(', '))}${t.kecib ? _(', keçirilib') : ''}"><img src="${esc(t.sekil)}" alt=""><span>${i + 1}</span>${g.length > 1 ? `<em>${g.length}</em>` : ''}</button>` : `<span class="${d === bugun ? 'bu' : ''}"${d === bugun ? ` title="${_('Bu gün')}"` : ''}>${i + 1}</span>`;
  }).join('');
}
function show(first) {
  const t = sec; if (!t) { $('ev').innerHTML = `<h2>${_('Yeni tarixlər tezliklə')}</h2><p>${_('Tarix açılanda sizə yazaq?')}</p><a class="btn coral" href="${esc(wa(_('Salam! Yeni master-klass tarixləri açılanda mənə yazın.')))}" target="_blank" rel="noopener">${_('WhatsApp-da yaz')}${icon('go')}</a>`; return; }
  const ayni = siyahi.filter((x) => x.tarix === t.tarix), w = HG[new Date(`${t.tarix}T00:00Z`).getUTCDay()];
  $('ev').innerHTML = `${ayni.length > 1 ? `<div class="eyni">${ayni.map((x) => `<button type="button" data-id="${x.id}" aria-pressed="${x === t}">${x.saat ? `${x.saat} ` : ''}${esc(x.ad)}</button>`).join('')}</div>` : ''}<span class="date" style="--c:${esc(t.reng)}">${icon('cal')}${gun(t.tarix)}, ${w}${t.saat ? `, ${t.saat}` : ''}</span><h2>${esc(t.ad)}</h2><p>${esc(t.metn)}</p><div class="bt"><div class="fx"><span><b>${t.yas[0]}–${t.yas[1]}</b>${_('yaş')}</span><span><b>${t.qiymet}&nbsp;AZN</b>${_('bir uşaq')}</span></div>${t.kecib ? `<b>${_('Keçirilib')}</b>` : `<button class="btn coral" type="button" data-open="${t.id}">${t.qalan === 0 ? _('Gözləmə siyahısı') : _('Yazıl')}${icon('go')}</button>`}</div>${!t.kecib && t.qalan != null && t.qalan <= 5 ? `<p class="qalan">${t.qalan ? _('{0} yer qalıb.', t.qalan) : _('Yerlər dolub')}</p>` : ''}`;
  if (!first) replay($('ev'), 'swap');
  if (first) { const i = document.querySelector('#pic img'); i.src = t.boyuk; i.alt = t.ad; $('pic').dataset.now = t.boyuk; } else paint($('pic'), t.boyuk, t.ad);
}
$('gunler').onclick = (e) => { const b = e.target.closest('.day'); if (!b) return; { const g = siyahi.filter((t) => t.tarix === b.dataset.d); sec = g.find(uygun) || g[0]; } all('.day').forEach((x) => x.setAttribute('aria-pressed', x === b)); show(); };
$('ev').addEventListener('click', (e) => { const b = e.target.closest('.eyni button'); if (b) { sec = siyahi.find((t) => t.id == b.dataset.id); show(); } });
$('ay-e').onclick = () => { m--; calendar(); }; $('ay-n').onclick = () => { m++; calendar(); };
$('yaslar').innerHTML = `<button type="button" data-y="0" aria-pressed="true">${_('Hamısı')}</button>${[4, 5, 6, 7, 8, 9, 10, 11, 12].map((y) => `<button type="button" data-y="${y}" aria-pressed="false" aria-label="${_('{0} yaş', y)}">${y}</button>`).join('')}`;
$('yaslar').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; yasi = +b.dataset.y; all('#yaslar button').forEach((x) => x.setAttribute('aria-pressed', x === b)); if (sec && !uygun(sec)) { const t = aciq.find(uygun); if (t) { sec = t; m = ym(t.tarix); show(); } } calendar(); };
$('fan').onclick = (e) => {
  const b = e.target.closest('button'); if (!b) return; const t = aciq.find((x) => x.ev === b.dataset.ev);
  if (t) { sec = t; m = ym(t.tarix); yasi = 0; all('#yaslar button').forEach((x, i) => x.setAttribute('aria-pressed', !i)); calendar(); scrollTo({ top: innerWidth > 1180 ? 0 : $('pic').getBoundingClientRect().top + scrollY - 90, behavior: anim ? 'smooth' : 'auto' }); setTimeout(show, anim ? 450 : 0); }
  else $('fan-m').innerHTML = `${_('{0} üzrə yaxın tarix hələ yoxdur.', EVLER[b.dataset.ev])} <a href="${esc(wa(_('Salam! {0} master-klassının tarixi açılanda mənə yazın.', EVLER[b.dataset.ev])))}" target="_blank" rel="noopener">${_('WhatsApp-da yazın, xəbər verək.')}</a>`;
};
calendar(); show(true);
}

/* ---------- TƏKLİFLƏR: seç, uşaq sayını və yeri yaz, qiymət soruş. Ad və nömrə yazılsa, sorğu bazaya düşür; yazmadan da WhatsApp-a keçmək olur ---------- */
if (TEKLIFLER.siyahi.length) {
  const { _, dil, $, all, esc, icon, wa, replay } = MK, T = TEKLIFLER.siyahi, sec = new Set(), u = $('tk-u'), say = () => Math.min(500, Math.max(1, parseInt(u.value, 10) || 1));
  $('teklifler').hidden = false; $('tk-d').innerHTML = TEKLIFLER.daxil.map((d) => `<li>${icon('ok')}${esc(d)}</li>`).join('');
  $('tk-g').innerHTML = T.map((t, i) => `<div class="tk-w"><button type="button" class="tk" data-t="${i}" aria-pressed="false"><span class="tk-p"><img src="${esc(t.sekil)}" width="840" height="750" loading="lazy" alt=""><i>${icon('ok')}</i></span><b${t.az ? ` data-az="${esc(t.az)}"` : ''}>${esc(t.ad)}</b>${t.elave ? `<small>+ ${esc(t.elave)}</small>` : ''}</button>${t.yol ? `<a class="tk-a" href="master-klass/${esc(t.yol)}" aria-label="${esc(_('{0}: ətraflı', t.ad))}">${_('Ətraflı')}</a>` : ''}</div>`).join('');
  let acar = MK.uuid(), bilet = null, alindi = 0;
  const link = () => { const y = $('tk-y').value.trim(); $('sr-kec').href = $('sr-wa').href = wa(`${_('Salam! Bu master-klassların qiymətini öyrənmək istəyirəm:')}\n${[...sec].map((i) => `• ${T[i].ad}`).join('\n')}\n${_('Uşaq sayı')}: ${say()}${y ? `\n${_('Yer')}: ${y}` : ''}`); };
  const goster = () => {
    all('#tk-g .tk').forEach((b) => b.setAttribute('aria-pressed', sec.has(+b.dataset.t))); $('tk-0').hidden = sec.size > 0; $('tk-0').classList.remove('xe');
    const var_ = new Set(all('#tk-l li').map((l) => +l.dataset.t)); all('#tk-l li').forEach((l) => sec.has(+l.dataset.t) || l.remove());
    for (const i of sec) if (!var_.has(i)) $('tk-l').insertAdjacentHTML('beforeend', `<li data-t="${i}"><img src="${esc(T[i].sekil)}" alt=""><span>${esc(T[i].ad)}</span><button type="button" aria-label="${esc(_('{0}: çıxar', T[i].ad))}">${icon('x')}</button></li>`);
    $('tk-ms').textContent = _('{0} seçilib', sec.size); bax(); link();
  };
  let gorunur = false; const bax = () => { $('tk-m').hidden = !sec.size || gorunur; }; new IntersectionObserver(([e]) => { gorunur = e.isIntersecting || e.boundingClientRect.top < 0; bax(); }, { rootMargin: '0px 0px -90px 0px' }).observe($('tk-v'));
  $('tk-g').onclick = (e) => { const b = e.target.closest('.tk'); if (!b) return; const i = +b.dataset.t; sec.has(i) ? sec.delete(i) : (sec.add(i), replay(b, 'pop')); goster(); };
  $('tk-l').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; sec.delete(+b.parentElement.dataset.t); goster(); $('tk-g').querySelector(`[data-t="${b.parentElement.dataset.t}"]`)?.focus({ preventScroll: true }); };
  $('tk-v').addEventListener('click', (e) => { const n = e.target.closest('[data-n]'); if (n) { u.value = Math.min(500, Math.max(1, say() + +n.dataset.n)); link(); } });
  $('tk-v').oninput = link; u.onblur = () => { u.value = say(); link(); }; $('tk-v').onsubmit = (e) => { e.preventDefault(); qiymet(); };
  const D = $('sr'), F = $('sr-f'), S = { ad: $('sr-ad'), telefon: $('sr-tel'), raziyam: $('sr-raz') }, xeta = (el, m = '') => { el.setAttribute('aria-invalid', !!m); $(el.id.replace('sr-', 'sr-e-')).textContent = m; };
  const qiymet = () => {
    if (!sec.size) { $('tk-0').textContent = _('Əvvəl ən azı bir master-klass seçin.'); $('tk-0').classList.add('xe'); return replay($('tk-0'), 'shake'); }
    link(); acar = MK.uuid(); alindi = Date.now(); bilet = MK.bilet(); $('sr-s').textContent = `${[...sec].map((i) => T[i].ad).join(', ')}. ${_('{0} uşaq', say())}.`; F.hidden = false; $('sr-ok').hidden = true; $('sr-e').textContent = ''; Object.values(S).forEach((el) => xeta(el)); D.showModal();
  };
  $('sr-m').innerHTML = RAZILIQ.sorgu.bendler.map((b) => `<li>${esc(b)}</li>`).join(''); D.addEventListener('click', (e) => e.target === D && D.close());
  F.oninput = (e) => { const el = Object.values(S).find((x) => x === e.target); if (el) xeta(el); $('sr-e').textContent = ''; };
  F.onsubmit = async (e) => {
    e.preventDefault(); const go = $('sr-go'); if (go.disabled) return; const ad = S.ad.value.trim();
    xeta(S.ad, ad.length < 2 ? _('Adınızı yazın.') : ''); xeta(S.telefon, MK.telOk(S.telefon.value) ? '' : _('Nömrəni tam yazın, məsələn 055 123 45 67.')); xeta(S.raziyam, S.raziyam.checked ? '' : _('Razılıq işarəsini qoyun və ya yazmadan WhatsApp-a keçin.'));
    const bad = Object.values(S).filter((el) => el.getAttribute('aria-invalid') === 'true'); if (bad.length) { bad[0].focus(); bad.forEach((el) => replay(el, 'shake')); return; }
    go.disabled = true; go.classList.add('gozle');
    try {
      let b = await bilet; if (!b) { alindi = Date.now(); b = await (bilet = MK.bilet()); } if (!window.MKDEMO) await new Promise((r) => setTimeout(r, Math.max(0, alindi + 2300 - Date.now()))); // server 2 saniyədən tez göndərilən formanı robot sayır
      await MK.post('sorgu', { dil, ad, telefon: S.telefon.value, teklif: [...sec].map((i) => T[i].az || T[i].ad), say: say(), yer: $('tk-y').value.trim(), raziyam: true, versiya: RAZILIQ.sorgu.versiya, bilet: b, reklam: $('sr-rek').checked, sirket: $('sr-sir').value, acar });
      $('sr-t').textContent = window.MKDEMO ? _('Az qaldı!') : _('Sorğunuz çatdı!'); $('sr-n').textContent = window.MKDEMO ? _('Bu, saytın sınaq nüsxəsidir, sorğu studiyaya getməyib. Qiyməti WhatsApp-da soruşun.') : _('Qiyməti {0} nömrəsinə WhatsApp-da yazacağıq. Tələsirsinizsə, indi özünüz yazın.', S.telefon.value.trim());
      F.hidden = true; $('sr-ok').hidden = false; $('sr-t').focus(); bilet = null;
    } catch (x) {
      if (!x.sahe) bilet = null;
      if (S[x.sahe]) { xeta(S[x.sahe], x.message); S[x.sahe].focus(); } else $('sr-e').textContent = x.message;
    } finally { go.disabled = false; go.classList.remove('gozle'); }
  };
  /* Təklifin öz səhifəsindən gələndə o, artıq seçilmiş olur */
  { const y = new URLSearchParams(location.search).get('sec'), i = T.findIndex((t) => t.yol && t.yol === y); if (i >= 0) sec.add(i); }
  goster(); if (location.hash === '#teklifler') requestAnimationFrame(() => $('teklifler').scrollIntoView({ behavior: 'instant' }));
}
