/* OYUN VƏ BONUS: vərəqlənən albom. 3 ulduz = 1 stiker. Bonus qaydaları js/data.js faylındadır. */
{
const { _, kok, $, all, esc, stars, get, set, anim, sfx, replay, icon, albom, albomYaz, kodSade, kodGoster } = MK, lazim = BONUS.ulduz; let n = stars();
/* Vərəqləmək: vərəq dönəndə məzmun yarı yolda dəyişir */
const tabs = all('.tabs button'), sp = all('.spread'), leaf = $('leaf'); let now = 0, busy = false;
function go(k, quiet) {
  if (k === now || busy) return; const fw = k > now, sw = () => { sp.forEach((x, i) => { x.hidden = i !== k; }); };
  tabs.forEach((t, i) => { t.setAttribute('aria-selected', i === k); t.tabIndex = i === k ? 0 : -1; }); now = k;
  if (!anim || quiet || innerWidth <= 1180) return sw();
  busy = true; leaf.className = `leaf ${fw ? 'fw' : 'bw'}`; sfx.put(); setTimeout(sw, 300); setTimeout(() => { leaf.className = 'leaf'; busy = false; }, 770);
}
tabs.forEach((t, i) => { t.onclick = () => go(i); });
document.querySelector('.tabs').addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const k = (now + d + 3) % 3; go(k); tabs[k].focus(); } });
/* Stikerlər */
const st = [...$('stk').content.children]; let var_ = 0;
const slot = (s, i) => `<li>${i < var_ ? `<button type="button" style="--c:${s.dataset.c};--i:${i % 6};--r:${(i * 37 % 19) - 9}" aria-label="${esc(_('{0} stikeri', s.dataset.n))}">${s.innerHTML}</button>${s.dataset.n}` : `<i>${s.innerHTML}</i>${s.dataset.n}`}</li>`;
function stikerler() {
  n = stars(); var_ = Math.min(st.length, n / 3 | 0);
  $('sl0').innerHTML = st.slice(0, 6).map((s, i) => slot(s, i)).join(''); $('sl1').innerHTML = st.slice(6).map((s, i) => slot(s, i + 6)).join('');
  $('st-p').textContent = var_ === st.length ? _('Bütün stikerlər səndədir! {0} ulduz toplamısan.', n) : n ? _('{0} ulduzun var. Növbəti stikerə {1} ulduz qalıb.', n, 3 - n % 3) : _('Hər 3 ulduza bir stiker açılır. Oyna və albomu doldur.');
  $('dip').disabled = n < lazim; $('dip-p').textContent = n >= lazim ? _('Diplomun hazırdır, adını yaz!') : _('Diploma {0} ulduz qalıb.', lazim - n); alb();
}
for (const u of ['sl0', 'sl1']) $(u).onclick = (e) => { const b = e.target.closest('button'); if (!b) return; sfx.pop(); b.animate([{ rotate: '0deg' }, { rotate: '-16deg' }, { rotate: '12deg' }, { rotate: '0deg' }], 420); };

/* Albom kodu: stikerlər başqa telefonda da açılsın */
const link = (k) => `${location.origin}${location.pathname}#albom-${kodGoster(k)}`; let xeb = '';
function alb() {
  const a = albom(), varsa = `<button class="alb-l" type="button" data-alb="ac">${a ? _('Başqa kod yaz') : _('Kodum var')}</button>`;
  $('alb').innerHTML = `${a ? `<p>${_('Albomun kodu')} <b class="alb-k" translate="no">${kodGoster(a.kod)}</b></p><p class="alb-i">${_('Başqa telefonda bu kodla açın. İtməsin deyə özünüzə göndərin.')}</p><div class="alb-d"><a class="btn coral" href="https://wa.me/?text=${encodeURIComponent(_('Stiker albomumuzun kodu: {0}\nAçmaq üçün: {1}', kodGoster(a.kod), link(a.kod)))}" target="_blank" rel="noopener">${icon('wa')}${_('Özümə göndər')}</a><button class="btn line" type="button" data-alb="suret">${icon('suret')}${_('Kodu köçür')}</button></div>${varsa}`
    : n >= 3 ? `<p><b>${_('Stikerlər itməsin')}</b></p><p class="alb-i">${_('Albom indi yalnız bu brauzerdədir. Kod alın, başqa telefonda da açılsın. Ad və nömrə lazım deyil.')}</p><div class="alb-d"><button class="btn coral" type="button" data-alb="yarat">${_('Kod al')}${icon('go')}</button>${varsa}</div>` : `<div class="alb-d"><span class="alb-i">${_('Başqa telefonda albomunuz var?')}</span>${varsa}</div>`}<p class="alb-x" role="status">${esc(xeb)}</p>`;
}
const yaz = (m) => { xeb = m; const x = document.querySelector('.alb-x'); if (x) x.textContent = m; };
$('alb').onclick = async (e) => {
  const b = e.target.closest('[data-alb]'); if (!b) return; const k = b.dataset.alb;
  if (k === 'ac') { pen(); return; }
  if (k === 'suret') { try { await navigator.clipboard.writeText(kodGoster(albom().kod)); yaz(_('Kod köçürüldü.')); } catch { yaz(_('Köçürülmədi. Kodu özünüz yazın.')); } return; }
  b.disabled = true; try { await albomYaz(); sfx.pick(); xeb = ''; stikerler(); $('alb').querySelector('a').focus({ preventScroll: true }); } catch (x) { yaz(x.message); b.disabled = false; }
};
const pen = (k = '') => { $('alb-k').value = k; $('alb-e').textContent = ''; $('alb-n').hidden = !albom(); $('albd').showModal(); if (!k) $('alb-k').focus(); };
$('alb-k').oninput = () => { $('alb-e').textContent = ''; };
async function acKod(k) { await albomYaz(k); sfx.win(); xeb = _('Albom açıldı: {0} ulduz.', stars()); stikerler(); go(1, true); }
$('albf').onsubmit = async (e) => {
  e.preventDefault(); const b = e.target.querySelector('.btn'), k = kodSade($('alb-k').value); if (b.disabled) return; if (!/^[A-Z]{3}[2-9A-Z]{6}$/.test(k)) { $('alb-e').textContent = _('Kod 9 işarədir, məsələn AYI-7K2P9M.'); $('alb-k').focus(); return; }
  b.disabled = true; try { await acKod(k); $('albd').close(); } catch (x) { $('alb-e').textContent = x.message; } finally { b.disabled = false; }
};
stikerler();
/* Linklə gələn albom: burada başqa albom yoxdursa, özü açılır */
function unvan() {
  const m = location.hash.match(/^#albom-([\w-]+)$/); if (location.hash === '#stikerler') return go(1, true); if (!m) return false;
  history.replaceState(null, '', location.pathname + location.search); const k = kodSade(m[1]), a = albom(); go(1, true); if (a && a.kod !== k) return pen(kodGoster(k)); acKod(k).catch((x) => { pen(kodGoster(k)); $('alb-e').textContent = x.message; }); return true;
}
addEventListener('hashchange', unvan); if (unvan() !== true && albom()) albomYaz().then(() => stars() !== n && stikerler(), () => albom() || stikerler());
/* Oyundan "geri" ilə qayıdanda yeni ulduzlar görünsün */
addEventListener('pageshow', (e) => { if (e.persisted) stikerler(); });
/* Palitra kartı: hər gəliş bir boya */
{
  const G = BONUS.kart.gelis, P = [[96, 214], [74, 142], [118, 78], [196, 52], [282, 66], [344, 122], [372, 196]], C = ['#EE3F55', '#2F93DB', '#FFC62E', '#4FB89F', '#8B5BD6', '#F98A2B', '#F08FB4'];
  $('palkart').innerHTML = `<path d="M232 14C110 8 14 82 12 176c-2 82 66 140 158 144 50 2 62-26 52-54-12-36 14-58 58-52 74 10 140-10 148-76C438 60 344 20 232 14z" transform="translate(7 5)" fill="#E98AA0"/><path d="M232 14C110 8 14 82 12 176c-2 82 66 140 158 144 50 2 62-26 52-54-12-36 14-58 58-52 74 10 140-10 148-76C438 60 344 20 232 14z" fill="#FFEBDD"/>${[...Array(G)].map((x_, i) => { const [x, y] = P[i % 7], son = i === G - 1; return `<circle class="w" cx="${x}" cy="${y}" r="29"/><g class="f" style="--i:${i}"><circle cx="${x}" cy="${y}" r="${son ? 40 : 29}" fill="${son ? '#FFC93C' : C[i]}"/>${son ? '' : `<path d="M${x - 14} ${y - 10}q6-10 15-10" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>`}<text x="${x}" y="${y + 10}" text-anchor="middle" font-family="Quicksand,sans-serif" font-weight="700" font-size="${son ? 34 : 26}" fill="${son || i === 2 ? '#171B2B' : '#fff'}">${i + 1}</text></g>`; }).join('')}`;
  $('bn-p').textContent = _('Hər gəlişdə kartınıza bir boya əlavə olunur.'); $('bn-g').textContent = BONUS.kart.hediyye; $('nm').hidden = BONUS.TESDIQ;
  const I = { dost: ['Fırça', '#FFDDE0', 2], tort: ['Tort', '#ECE5FD', 3], qardas: ['Hədiyyə', '#FFF0C4', 9] };
  $('more').innerHTML = BONUS.digerleri.map((b) => { const q = st[I[b.ikon]?.[2] ?? 0]; return `<li><span style="background:${I[b.ikon]?.[1] || '#FFF0C4'};color:${q.dataset.c}">${q.innerHTML}</span><div><b>${esc(b.ad)}</b>${esc(b.izah)}</div></li>`; }).join('');
}
/* Diplom: şəkil telefonda yaranır, ad heç yerə göndərilmir */
const loqo = new Image(); loqo.src = kok + 'img/loqo.webp';
function diploma() {
  const c = document.createElement('canvas'), g = c.getContext('2d'), W = c.width = 1200, H = c.height = 850, ad = $('dip-ad').value.trim() || _('Balaca sənətkar'), F = 'Quicksand, sans-serif';
  g.fillStyle = '#FFFBF5'; g.fillRect(0, 0, W, H);
  const blob = (x, y, r, col, s) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 2 * Math.PI, q = r * (1 + .13 * Math.sin(a * 5 + s) + .07 * Math.sin(a * 9 + s * 2)); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(x + Math.cos(i * .9 + s) * r * 1.35, y + Math.sin(i * .9 + s) * r * 1.35, 6 + i * 2.4, 0, 7); g.fill(); } };
  blob(70, 60, 150, '#FFC93C', 1); blob(1140, 90, 130, '#F06BAF', 2); blob(60, 800, 130, '#3E9BE0', 3); blob(1130, 780, 170, '#4FB89F', 4); blob(1010, 850, 80, '#F9765A', 5);
  if (loqo.naturalWidth) g.drawImage(loqo, W / 2 - 122, 34, 244, 244);
  g.textAlign = 'center'; g.fillStyle = '#171B2B'; g.font = `700 84px ${F}`; g.fillText(_('DİPLOM'), W / 2, 362); g.font = `600 30px ${F}`; g.fillText(_('Bu diplom verilir'), W / 2, 414);
  let z = 96; do { g.font = `700 ${z -= 4}px ${F}`; } while (g.measureText(ad).width > 860); g.fillStyle = '#C43816'; g.fillText(ad, W / 2, 516);
  g.fillStyle = '#171B2B'; g.font = `600 34px ${F}`; g.fillText(_('Masterklass Azerbaijan oyunlarında'), W / 2, 590); g.fillText(_('{0} ulduz toplayan Boya ustasına', stars()), W / 2, 634);
  g.fillStyle = '#FFC21F'; for (let k = 0; k < 3; k++) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 17 : 38; g.lineTo(W / 2 + (k - 1) * 96 + Math.cos(a) * r, 706 + Math.sin(a) * r); } g.fill(); }
  g.fillStyle = '#4C5164'; g.font = `600 28px ${F}`; g.fillText('masterklas.az', W / 2, 800);
  const u = c.toDataURL('image/png'); $('dip-img').src = u; $('dip-dl').href = u;
}
$('dip-dl').hidden = window.top !== window;
$('dip').onclick = () => { $('dip-ad').value ||= get('ad', ''); $('dipl').showModal(); Promise.all([document.fonts.load('700 90px Quicksand', 'ƏəşğıЯя'), loqo.decode().catch(() => {})]).then(diploma, diploma); };
$('dip-ad').oninput = () => { set('ad', $('dip-ad').value.trim()); diploma(); };
}
