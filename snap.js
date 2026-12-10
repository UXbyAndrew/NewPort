/* Hero -> first section snapping for the homepage.
   Desktop (mouse / trackpad / keys): one gesture in the hero glides down to the work section,
   and one gesture up from the top of the work section glides back to the hero.
   Everywhere else the page scrolls normally. Touch screens use CSS scroll-snap on just these
   two sections (see style.css), and visitors who prefer reduced motion get normal scrolling. */
(() => {
  const hero = document.querySelector('.hero[data-snap]');
  const work = document.querySelector('#work[data-snap]');
  if (!hero || !work) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (reduced || !fine) return;
  const root = document.documentElement;
  root.classList.add('has-snap');

  const EPS = 3, DUR = 850;
  const topOf = s => Math.round(s.getBoundingClientRect().top + scrollY);

  let animating = false, coasting = false, lastAbs = 0, lastT = 0;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const glide = to => {
    const from = scrollY, d = to - from;
    if (Math.abs(d) < 1) return;
    animating = true;
    const t0 = performance.now();
    const step = now => {
      const p = Math.min(1, (now - t0) / DUR);
      scrollTo({ top: from + d * ease(p), behavior: 'instant' });
      if (p < 1) requestAnimationFrame(step);
      else { animating = false; coasting = true; }   // ignore the rest of this swipe's coasting
    };
    requestAnimationFrame(step);
  };

  // only the hero <-> work hand-off is snapped; anything else returns null (normal scrolling)
  const target = (dir, delta) => {
    const y = scrollY, w = topOf(work), h = topOf(hero);
    if (dir > 0) return y < w - EPS ? w : null;                 // anywhere in the hero, going down
    if (y <= h + EPS) return null;                              // already at the top
    if (y < w - EPS) return h;                                  // between the two, going up
    if (y <= w + EPS) return h;                                 // at the top of work, going up
    return y + delta < w ? w : null;                            // don't overshoot past the top of work
  };

  addEventListener('wheel', e => {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;   // pinch-zoom / sideways swipes
    const now = performance.now();
    // A new swipe starts after a pause, or when the scroll speed jumps back up.
    // Trackpad coasting only ever slows down, so it never counts as a new swipe.
    const abs = Math.abs(e.deltaY);
    const fresh = now - lastT > 160 || (abs > lastAbs * 1.5 && abs > 6);
    lastAbs = abs; lastT = now;
    if (fresh) coasting = false;
    if (animating || coasting) { e.preventDefault(); return; }
    const dir = Math.sign(e.deltaY); if (!dir) return;
    const to = target(dir, e.deltaY);
    if (to == null) return;                                     // let the browser scroll normally
    e.preventDefault();
    glide(Math.max(0, to));
  }, { passive: false });

  addEventListener('keydown', e => {
    if (e.target.closest('input, textarea, select, [contenteditable]') || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    const dir = (k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !e.shiftKey)) ? 1
              : (k === 'ArrowUp' || k === 'PageUp' || (k === ' ' && e.shiftKey)) ? -1 : 0;
    if (!dir) return;
    if (e.target.closest('button, a, [role="button"]') && k === ' ') return;
    if (animating) { e.preventDefault(); return; }
    const to = target(dir, dir * vh() * .9);
    if (to == null) return;
    e.preventDefault();
    glide(Math.max(0, to));
  });
})();
