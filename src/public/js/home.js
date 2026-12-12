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
