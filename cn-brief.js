// Cirkul nav brief: before/after switch on the task chart (auto-flips once when seen), and play the menu video only while on screen
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-cmp]').forEach(card => {
    const btns = card.querySelectorAll('.seg button');
    let touched = false;
    const set = v => { card.classList.toggle('is-b', v === 'b'); btns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v))); };
    btns.forEach(b => b.addEventListener('click', () => { touched = true; set(b.dataset.v); }));
    if (reduce) return;
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; io.disconnect();
      setTimeout(() => { if (!touched) set('b'); }, 2600);
    }), { threshold: .5 });
    io.observe(card);
  });
  document.querySelectorAll('.shot--video video').forEach(v => {
    if (reduce) { v.removeAttribute('loop'); return; }
    new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause(); }), { threshold: .35 }).observe(v);
  });
})();

// hero: the laptop opens once when it first comes into view, then rests on its last frame (poster shows it for reduced motion)
document.querySelectorAll('.hero-vid').forEach(v => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { v.play().catch(() => {}); io.disconnect(); } }), { threshold: .4 });
  io.observe(v);
});
