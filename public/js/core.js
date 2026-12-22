/* ORTAQ KÖMƏKÇİLƏR: bütün səhifələr və oyunlar istifadə edir */
window.MK = (() => {
  const $ = (id) => document.getElementById(id), all = (q, r = document) => [...r.querySelectorAll(q)];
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
  const soundBtn = (b) => { const p = () => { b.setAttribute('aria-pressed', !sound); b.setAttribute('aria-label', sound ? 'Səsi söndür' : 'Səsi aç'); b.classList.toggle('mute', !sound); }; b.onclick = () => { sound = !sound; set('ses', sound); p(); sfx.step(); }; p(); };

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
  const addStars = (n) => { set('ulduz', stars() + n); return stars(); };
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
    if (window.MKDEMO) return window.MKDEMO.api('POST', yol, govde);
    let r, d; try { r = await fetch(`/api/${yol}`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-mk': '1' }, body: JSON.stringify(govde) }); d = await r.json(); } catch { throw new Error('Sorğu getmədi. İnterneti yoxlayıb yenidən göndərin.'); }
    if (!r.ok) throw Object.assign(new Error(d.xeta), { sahe: d.sahe }); return d;
  };
  return { post, bilet, $, all, anim, clamp, esc, get, set, replay, tone, sfx, soundBtn, burst, stars, addStars, sum, fullscreen };
})();
