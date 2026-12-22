/* OYUN VƏ BONUS: vərəqlənən albom. 3 ulduz = 1 stiker. Bonus qaydaları js/data.js faylındadır. */
{
const { $, all, esc, stars, get, set, anim, sfx, replay } = MK, n = stars(), lazim = BONUS.ulduz;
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
const st = [...$('stk').content.children], var_ = Math.min(st.length, n / 3 | 0);
const slot = (s, i) => `<li>${i < var_ ? `<button type="button" style="--c:${s.dataset.c};--i:${i % 6};--r:${(i * 37 % 19) - 9}" aria-label="${s.dataset.n} stikeri">${s.innerHTML}</button>${s.dataset.n}` : `<i>${s.innerHTML}</i>${s.dataset.n}`}</li>`;
$('sl0').innerHTML = st.slice(0, 6).map((s, i) => slot(s, i)).join(''); $('sl1').innerHTML = st.slice(6).map((s, i) => slot(s, i + 6)).join('');
$('st-p').textContent = var_ === st.length ? `Bütün stikerlər səndədir! ${n} ulduz toplamısan.` : n ? `${n} ulduzun var. Növbəti stikerə ${3 - n % 3} ulduz qalıb.` : 'Hər 3 ulduza bir stiker açılır. Oyna və albomu doldur.';
all('.slots button').forEach((b) => { b.onclick = () => { sfx.pop(); b.animate([{ rotate: '0deg' }, { rotate: '-16deg' }, { rotate: '12deg' }, { rotate: '0deg' }], 420); }; });
$('dip').disabled = n < lazim; $('dip-p').textContent = n >= lazim ? 'Diplomun hazırdır, adını yaz!' : `Diploma ${lazim - n} ulduz qalıb.`;
/* Palitra kartı: hər gəliş bir boya */
{
  const G = BONUS.kart.gelis, P = [[96, 214], [74, 142], [118, 78], [196, 52], [282, 66], [344, 122], [372, 196]], C = ['#EE3F55', '#2F93DB', '#FFC62E', '#4FB89F', '#8B5BD6', '#F98A2B', '#F08FB4'];
  $('palkart').innerHTML = `<path d="M232 14C110 8 14 82 12 176c-2 82 66 140 158 144 50 2 62-26 52-54-12-36 14-58 58-52 74 10 140-10 148-76C438 60 344 20 232 14z" transform="translate(7 5)" fill="#E98AA0"/><path d="M232 14C110 8 14 82 12 176c-2 82 66 140 158 144 50 2 62-26 52-54-12-36 14-58 58-52 74 10 140-10 148-76C438 60 344 20 232 14z" fill="#FFEBDD"/>${[...Array(G)].map((_, i) => { const [x, y] = P[i % 7], son = i === G - 1; return `<circle class="w" cx="${x}" cy="${y}" r="29"/><g class="f" style="--i:${i}"><circle cx="${x}" cy="${y}" r="${son ? 40 : 29}" fill="${son ? '#FFC93C' : C[i]}"/>${son ? '' : `<path d="M${x - 14} ${y - 10}q6-10 15-10" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>`}<text x="${x}" y="${y + 10}" text-anchor="middle" font-family="Quicksand,sans-serif" font-weight="700" font-size="${son ? 34 : 26}" fill="${son || i === 2 ? '#171B2B' : '#fff'}">${i + 1}</text></g>`; }).join('')}`;
  $('bn-p').textContent = 'Hər gəlişdə kartınıza bir boya əlavə olunur.'; $('bn-g').textContent = BONUS.kart.hediyye; $('nm').hidden = BONUS.TESDIQ;
  const I = { dost: ['Fırça', '#FFDDE0', 2], tort: ['Tort', '#ECE5FD', 3], qardas: ['Hədiyyə', '#FFF0C4', 9] };
  $('more').innerHTML = BONUS.digerleri.map((b) => { const q = st[I[b.ikon]?.[2] ?? 0]; return `<li><span style="background:${I[b.ikon]?.[1] || '#FFF0C4'};color:${q.dataset.c}">${q.innerHTML}</span><div><b>${esc(b.ad)}</b>${esc(b.izah)}</div></li>`; }).join('');
}
/* Diplom: şəkil telefonda yaranır, ad heç yerə göndərilmir */
function diploma() {
  const c = document.createElement('canvas'), g = c.getContext('2d'), W = c.width = 1200, H = c.height = 850, ad = $('dip-ad').value.trim() || 'Balaca sənətkar', F = 'Quicksand, sans-serif';
  g.fillStyle = '#FFFBF5'; g.fillRect(0, 0, W, H);
  const blob = (x, y, r, col, s) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 2 * Math.PI, q = r * (1 + .13 * Math.sin(a * 5 + s) + .07 * Math.sin(a * 9 + s * 2)); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(x + Math.cos(i * .9 + s) * r * 1.35, y + Math.sin(i * .9 + s) * r * 1.35, 6 + i * 2.4, 0, 7); g.fill(); } };
  blob(70, 60, 150, '#FFC93C', 1); blob(1140, 90, 130, '#F06BAF', 2); blob(60, 800, 130, '#3E9BE0', 3); blob(1130, 780, 170, '#4FB89F', 4); blob(1010, 850, 80, '#F9765A', 5);
  g.textAlign = 'center'; g.fillStyle = '#171B2B'; g.font = `700 96px ${F}`; g.fillText('DİPLOM', W / 2, 215); g.font = `600 34px ${F}`; g.fillText('Bu diplom verilir', W / 2, 300);
  let z = 104; do { g.font = `700 ${z -= 4}px ${F}`; } while (g.measureText(ad).width > 860); g.fillStyle = '#C43816'; g.fillText(ad, W / 2, 425);
  g.fillStyle = '#171B2B'; g.font = `600 34px ${F}`; g.fillText('Masterklass Azerbaijan oyunlarında', W / 2, 520); g.fillText(`${stars()} ulduz toplayan Boya ustasına`, W / 2, 566);
  g.fillStyle = '#FFC21F'; for (let k = 0; k < 3; k++) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 17 : 38; g.lineTo(W / 2 + (k - 1) * 96 + Math.cos(a) * r, 650 + Math.sin(a) * r); } g.fill(); }
  g.fillStyle = '#4C5164'; g.font = `600 28px ${F}`; g.fillText('masterklas.az', W / 2, 760);
  const u = c.toDataURL('image/png'); $('dip-img').src = u; $('dip-dl').href = u;
}
$('dip-dl').hidden = window.top !== window;
$('dip').onclick = () => { $('dip-ad').value ||= get('ad', ''); $('dipl').showModal(); document.fonts.load('700 90px Quicksand', 'Əəşğı').then(diploma, diploma); };
$('dip-ad').oninput = () => { set('ad', $('dip-ad').value.trim()); diploma(); };
}
