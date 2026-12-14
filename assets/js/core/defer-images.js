/* core/defer-images.js — below-the-fold images that wait for the reader (PR #46 G5A; v1.7.0 350px tuning).
   loading="lazy" still starts an image up to ~2,500 px away, so Main's posters and service images were fetched
   with the first paint and counted against it. An image marked data-src / data-srcset gets its source only when it
   comes within 350 px of the viewport (v1.1.1: 600 px still fetched them inside the phone LCP window), with the rest
   of its section. Without IntersectionObserver every image loads at once. */
function init() {
  const imgs = Array.prototype.slice.call(document.querySelectorAll('img[data-src]'));
  if (!imgs.length) return;
  const show = (img) => {
    if (img.dataset.srcset) img.srcset = img.dataset.srcset;
    img.src = img.dataset.src;
  };
  if (!('IntersectionObserver' in window)) { imgs.forEach(show); return; }
  const near = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const group = e.target.closest('section') || document;
    group.querySelectorAll('img[data-src]').forEach((img) => {
      if (img.getAttribute('src')) return;
      show(img);
      near.unobserve(img);
    });
  }), { rootMargin: '0px 0px 350px 0px' });
  imgs.forEach((img) => near.observe(img));
}

export { init };
