/* ORTAQ KÖMƏKÇİLƏR: bütün səhifələr və oyunlar istifadə edir */
window.MK = (() => {
  const $ = (id) => document.getElementById(id), all = (q, r = document) => [...r.querySelectorAll(q)];
  /* DİL: mətnlər Azərbaycan dilindədir, /ru/ və /en/ səhifələrində js/luget-*.js əvəz edir. {0}, {1} dəyişən yerləridir */
  const dil = document.documentElement.lang || 'az', L = window.LUGET || {}, kok = document.documentElement.dataset.kok || '';
  const _ = (s, ...a) => { const t = Object.hasOwn(L, s) ? L[s] : s; return typeof t === 'function' ? t(...a) : a.length ? t.replace(/\{(\d)\}/g, (m, i) => a[i]) : t; };
  const AY = L['@ay'] || ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'İyun', 'İyul', 'Avqust', 'Sentyabr', 'Oktyabr', 'Noyabr', 'Dekabr'], AYG = L['@ayg'] || AY.map((x) => x.toLocaleLowerCase('az')), HG = L['@hg'] || ['bazar', 'bazar ertəsi', 'çərşənbə axşamı', 'çərşənbə', 'cümə axşamı', 'cümə', 'şənbə'];
  const anim = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Yaddaş yalnız bu brauzerdədir, heç yerə göndərilmir
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem('mk-' + k)) ?? d; } catch { return d; } };
  const set = (k, v) => { try { localStorage.setItem('mk-' + k, JSON.stringify(v)); return true; } catch { return false; } };
  const replay = (el, c) => { el.classList.remove(c); void el.getBoundingClientRect(); el.classList.add(c); };

  /* Səs: fayl yoxdur, brauzer özü yaradır */
  let ac = null, sound = get('ses', true);
  const tone = (f, d = .12, type = 'sine', v = .13, w = 0) => {
    if (!sound) return;
    try {
      ac ||= new AudioContext(); if (ac.state === 'suspended') ac.resume();
      const t = ac.currentTime + w, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .03);
    } catch { /* səs açılmasa, oyun davam edir */ }
  };
  const sfx = {
    step: () => tone(600, .06, 'triangle', .07), bad: () => tone(150, .16, 'square', .04), put: () => tone(330, .1), pop: () => { tone(880, .08); tone(1320, .14, 'sine', .11, .07); },
    pick: () => { tone(523, .1); tone(784, .16, 'sine', .11, .08); }, win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, .28, 'triangle', .12, i * .12)),
  };
  const soundBtn = (b) => { const p = () => { b.setAttribute('aria-pressed', !sound); b.setAttribute('aria-label', sound ? _('Səsi söndür') : _('Səsi aç')); b.classList.toggle('mute', !sound); }; b.onclick = () => { sound = !sound; set('ses', sound); p(); sfx.step(); }; p(); };

  /* Boya və ulduz səpintisi */
  const COL = ['#FFC62E', '#F9765A', '#E4469B', '#8B6BE8', '#3E9BE0', '#4FB89F']; let bits = [], on = false;
  function burst(x, y, n = 90) {
    const fx = $('fx'); if (!anim || !fx) return;
    const dpr = Math.min(devicePixelRatio, 2), c = fx.getContext('2d'); fx.style.display = 'block'; fx.width = innerWidth * dpr; fx.height = innerHeight * dpr;
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.3, v = 7 + Math.random() * 13; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 4 + Math.random() * 7, c: COL[i % 6], s: i % 3, a: Math.random() * 6, w: (Math.random() - .5) * .3, t: 0 }); }
    if (on) return; on = true; let last = performance.now();
    const go = (now) => {
      const k = Math.min(2.5, (now - last) / 16.7); last = now; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, innerWidth, innerHeight);
      bits = bits.filter((b) => b.t < 110 && b.y < innerHeight + 30);
      for (const b of bits) {
        b.t += k; b.vx *= .985 ** k; b.vy = (b.vy + .42 * k) * .985 ** k; b.x += b.vx * k; b.y += b.vy * k; b.a += b.w * k;
        c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.globalAlpha = clamp((110 - b.t) / 25); c.fillStyle = b.c; c.beginPath();
        if (b.s === 0) c.arc(0, 0, b.r * .7, 0, 7); else if (b.s === 1) c.ellipse(0, 0, b.r * 1.2, b.r * .45, 0, 0, 7); else for (let j = 0; j < 10; j++) { const q = j * Math.PI / 5, R = j % 2 ? b.r * .5 : b.r * 1.15; c.lineTo(Math.cos(q) * R, Math.sin(q) * R); }
        c.fill(); c.restore();
      }
      if (bits.length) requestAnimationFrame(go); else { on = false; fx.style.display = 'none'; }
    };
    requestAnimationFrame(go);
  }

  /* Oyun ulduzları: hər oyunun ən yaxşı nəticəsi yox, hamısının cəmi */
  const stars = () => get('ulduz', 0);
  const albom = () => get('albom', null);
  let gt = 0;
  const addStars = (n) => { set('ulduz', stars() + n); const a = albom(); if (a && n) { a.oz += n; set('albom', a); clearTimeout(gt); gt = setTimeout(() => { gt = 0; albomYaz().catch(() => {}); }, 1200); } return stars(); };
  const sum = stars;

  /* Tam ekran: iPhone-da brauzer icazə vermir, ona görə orada səhifənin özü ekranı doldurur */
  const fullscreen = async () => {
    const d = document, e = d.documentElement;
    if (d.fullscreenElement || d.webkitFullscreenElement) return (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    try { await (e.requestFullscreen || e.webkitRequestFullscreen).call(e); return true; } catch { return false; }
  };
  /* Serverə yazır. Sınaq səhifəsində server yoxdur, məlumat yalnız bu brauzerdə qalır (demo.js) */
  const bilet = async () => { if (window.MKDEMO) return ''; try { return (await (await fetch('/api/bilet')).json()).bilet; } catch { return ''; } };
  const post = async (yol, govde) => {
    if (window.MKDEMO) return window.MKDEMO.api('POST', yol, govde).catch((e) => { e.message = _(e.message); throw e; });
    let r, d; try { r = await fetch(`/api/${yol}`, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', 'x-mk': '1' }, body: JSON.stringify(govde) }); d = await r.json(); } catch { throw new Error(_('Sorğu getmədi. İnterneti yoxlayıb yenidən göndərin.')); }
    if (!r.ok) throw Object.assign(new Error(_(d.xeta)), { sahe: d.sahe }); return d;
  };
  /* STİKER ALBOMU. Kod serverdədir, "oz" bu cihazda qazanılan ulduzdur. Kodsuz çağırılsa: albom varsa yenilənir, yoxdursa yenisi yaranır */
  const kodSade = (s) => String(s).replace(/[İı]/g, 'I').toUpperCase().replace(/[^A-Z0-9]/g, ''), kodGoster = (k) => `${k.slice(0, 3)}-${k.slice(3)}`;
  const albomYaz = async (kod) => {
    const e = albom(), a = e && (!kod || e.kod === kod) ? e : { kod, cihaz: [...crypto.getRandomValues(new Uint8Array(5))].map((b) => b.toString(16).padStart(2, '0')).join(''), oz: e ? 0 : stars() };
    let r; try { r = await post('albom', { ...(a.kod ? { kod: a.kod } : {}), cihaz: a.cihaz, oz: a.oz }); } catch (x) { if (a === e && x.sahe === 'kod') set('albom', null); throw x; }
    const indi = albom(), artan = e && indi?.kod === r.kod ? indi.oz - a.oz : e ? 0 : stars() - a.oz; /* sorğu gedərkən qazanılan */ set('albom', { kod: r.kod, cihaz: a.cihaz, oz: a.oz + Math.max(0, artan) }); set('ulduz', r.ulduz + Math.max(0, artan)); return r;
  };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && gt) { clearTimeout(gt); gt = 0; albomYaz().catch(() => {}); } });
  if ($('card')) { /* oyun səhifəsi */
    if (albom()) albomYaz().then(() => { if ($('st')) $('st').textContent = stars(); }, () => {});
    new MutationObserver(() => { if (!albom() && stars() >= 3 && !$('card').querySelector('.alb-y')) $('card').insertAdjacentHTML('beforeend', `<a class="alb-y" href="oyunlar.html#stikerler">${_('Yeni stikerin var! Albomunu saxla ki, itməsin')}</a>`); }).observe($('card'), { childList: true });
  }

  /* STATİSTİKA: yalnız ümumi say gedir (səhifə, basılan düymə). Ad, nömrə, tanıdan nişan göndərilmir.
     "ilk": bu brauzer bu gün birinci dəfədir; tarix yalnız brauzerin özündə qalır. Paneli açan brauzer sayılmır */
  const say = (L) => { if (window.MKDEMO || navigator.webdriver || get('sahib', false)) return; try { fetch('/api/say', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', 'x-mk': '1' }, body: JSON.stringify(L) }).catch(() => {}); } catch { /* sayılmasa da olar */ } };
  const ilk = (k) => { const g = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Baku' }).format(new Date()); if (get(`gun-${k}`) === g) return false; set(`gun-${k}`, g); return true; };
  const sehife = location.pathname.split('/').pop().replace(/\.html$/, '').replace(/^(index)?$/, 'ana'), yer_ = /\/master-klass\//.test(location.pathname) ? 'teklif' : sehife;
  const menbe = () => {
    const u = navigator.userAgent, q = (new URLSearchParams(location.search).get('utm_source') || '').toLowerCase(); let h = ''; try { h = new URL(document.referrer).hostname; } catch { /* mənbə yoxdur */ } if (h === location.hostname) h = '';
    const t = `${q} ${h} ${/Instagram/.test(u) ? 'instagram' : /FBAN|FBAV/.test(u) ? 'facebook' : /musical_ly|TikTok/i.test(u) ? 'tiktok' : ''}`;
    return ['instagram', 'facebook', 'tiktok', 'whatsapp', 'google'].find((x) => t.includes(x)) || (/yandex|bing|duckduckgo|yahoo/.test(t) ? 'axtaris' : t.trim() ? 'diger' : 'birbasa');
  };
  const ac_ = () => { const i = ilk('baxis'); say([{ nov: 'baxis', ad: yer_, ilk: i }, ...(i ? [{ nov: 'menbe', ad: menbe() }, { nov: 'dil', ad: dil }, { nov: 'cihaz', ad: matchMedia('(pointer: coarse)').matches ? 'telefon' : 'komputer' }] : [])]); };
  if (document.visibilityState === 'visible') ac_(); else document.addEventListener('visibilitychange', ac_, { once: true });
  /* WhatsApp düyməsinin hansı olduğu */
  const YER = [['#sr-wa,#sr-kec,#tq-wa', 'teklif'], ['#wa', 'qeydiyyat'], ['#e-form a', 'qeydiyyat-xeta'], ['#bd-wa', 'devetname'], ['#yr-wa', 'yarisma'], ['#s-wa', 'aciqca'], ['#ch-wa', 'sual'], ['.mk-card a, .fan-m a', 'tarix'], ['.q-sil a', 'foto'], ['.ways a', 'elaqe']];
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented) return; if (e.target.closest?.('[data-open]')) return say([{ nov: 'forma', ad: 'acildi' }]);
    const a = e.target.closest?.('a[href]'); if (!a) return; const h = a.href, k = h.startsWith('tel:') ? 'zeng' : /instagram\.com/.test(h) ? 'instagram' : /google\.[a-z.]+\/maps/.test(h) ? 'xerite' : '';
    if (/^https:\/\/wa\.me\/\d/.test(h)) say([{ nov: 'wa', ad: YER.find(([s]) => a.matches(s))?.[1] || 'diger', ilk: ilk('wa') }, ...(a.id === 'sr-kec' ? [...document.querySelectorAll('#tk-g [aria-pressed=true] b')].map((b) => ({ nov: 'teklif', ad: b.dataset.az || b.textContent })) : [])]);
    else if (k) say([{ nov: 'klik', ad: k }]);
  });
  return { _, dil, kok, AY, AYG, HG, post, bilet, $, all, anim, clamp, esc, get, set, replay, tone, sfx, soundBtn, burst, stars, addStars, sum, fullscreen, albom, albomYaz, kodSade, kodGoster };
})();
