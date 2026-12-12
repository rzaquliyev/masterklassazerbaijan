// Ana səhifə: "Bu ay nə düzəldirik" karuseli. Sürüşmə üfüqi scroll-dur (JS olmadan da işləyir),
// düymələr bir kart addımı qədər sürüşdürür və kənarda söndürülür.
(function () {
  'use strict';
  var track = document.querySelector('[data-car-track]');
  if (!track) return;
  var viewport = track.parentElement;
  var prev = document.querySelector('[data-car-prev]');
  var next = document.querySelector('[data-car-next]');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function step() {
    var card = track.firstElementChild;
    if (!card) return 290;
    var gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 20;
    return card.getBoundingClientRect().width + gap;
  }

  function update() {
    var max = viewport.scrollWidth - viewport.clientWidth - 2;
    if (prev) prev.disabled = viewport.scrollLeft <= 2;
    if (next) next.disabled = viewport.scrollLeft >= max;
    var none = max <= 0;
    if (prev) prev.hidden = none;
    if (next) next.hidden = none;
  }

  function go(dir) {
    viewport.scrollBy({ left: dir * step(), behavior: reduce ? 'auto' : 'smooth' });
  }

  if (prev) prev.addEventListener('click', function () { go(-1); });
  if (next) next.addEventListener('click', function () { go(1); });
  viewport.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

// Hero stikerləri siçanla yüngül paralaks + bento kafellərində işıq ləkəsi.
// Yalnız siçan olan (hover + dəqiq göstərici) ekranlarda və reduced-motion olmayanda işləyir.
(function () {
  'use strict';
  var mq = window.matchMedia;
  if (!mq || mq('(prefers-reduced-motion: reduce)').matches || !mq('(hover: hover) and (pointer: fine)').matches) return;

  var hero = document.querySelector('.hero');
  var art = document.querySelector('[data-parallax]');
  if (hero && art) {
    art.querySelectorAll('[data-depth]').forEach(function (el) {
      el.style.setProperty('--dp', el.getAttribute('data-depth'));
    });
    var raf = 0, px = 0, py = 0;
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      px = ((e.clientX - r.left) / r.width - 0.5) * 2;
      py = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        art.style.setProperty('--px', px.toFixed(3));
        art.style.setProperty('--py', py.toFixed(3));
      });
    });
    hero.addEventListener('pointerleave', function () {
      art.style.setProperty('--px', '0');
      art.style.setProperty('--py', '0');
    });
  }

  document.querySelectorAll('[data-spot]').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });
})();
