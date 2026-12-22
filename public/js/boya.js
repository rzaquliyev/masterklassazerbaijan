/* BOYA EFFEKTİ: köhnə şəklin üstündən fırça ilə yenisi çəkilir (ana səhifədəki kimi) */
{
let n = 0;
const D = 'M-.1 .1C.3 -.02 .7 .02 1.05 .1 C1.2 .2 .8 .25 .5 .3 S-.2 .3 -.05 .42 S.6 .42 1.05 .44 C1.25 .55 .7 .6 .45 .64 S-.2 .64 -.05 .78 S.6 .76 1.05 .78 C1.25 .9 .7 .95 .3 .97 S-.1 1 -.1 1';
MK.paint = (box, src, alt = '', ax = 'xMid') => {
  const img = box.querySelector('img'); if (box.dataset.now === src) return; box.dataset.now = src; const id = `bm${++n}`, pre = new Image();
  const end = () => { if (box.dataset.now !== src) return; img.src = src; img.alt = alt; };
  if (!MK.anim) return end();
  pre.onload = () => {
    if (box.dataset.now !== src) return;
    box.insertAdjacentHTML('beforeend', `<svg class="pnt" aria-hidden="true"><defs><mask id="${id}" maskUnits="objectBoundingBox" maskContentUnits="objectBoundingBox" x="0" y="0" width="1" height="1"><path pathLength="1" d="${D}" fill="none" stroke="#fff" stroke-width=".32" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 1" stroke-dashoffset="1"/></mask></defs><image href="${src}" width="100%" height="100%" preserveAspectRatio="${ax}YMid slice" mask="url(#${id})"/></svg>`);
    const s = box.lastElementChild; s.querySelector('path').animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1150, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'forwards' }).onfinish = () => { end(); setTimeout(() => s.remove(), 120); };
  };
  pre.onerror = end; pre.src = src;
};
}
