/* Section snapping for the homepage.
   Desktop (mouse / trackpad / keys): one gesture glides to the next full-screen section.
   Sections taller than the screen scroll normally inside, then hand off to the next one.
   Going from the last section into the footer stays free. Touch screens use CSS scroll-snap
   (see style.css), and visitors who prefer reduced motion get normal scrolling. */
(() => {
  const secs = [...document.querySelectorAll('[data-snap]')];
  if (secs.length < 2) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (reduced || !fine) return;
  const root = document.documentElement;
  root.classList.add('has-snap');

  const EPS = 3, DUR = 850;
  const vh = () => innerHeight;
  const topOf = s => Math.round(s.getBoundingClientRect().top + scrollY);
  // each section gives one or two resting points: its top, and (if taller than the screen) its bottom edge
  const stops = () => secs.map(s => {
    const t = topOf(s), h = s.offsetHeight;
    const over = h - vh();
    if (over <= 0) return { top: t, end: t };
    if (over <= 80) return { top: t + over, end: t + over };        // barely too tall: one stop, showing all of its content
    return { top: t, end: t + over };                               // tall: arrive at the top, scroll through, leave from the bottom
  });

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

  // decide what one gesture in direction `dir` should do from the current position
  const target = (dir, delta) => {
    const y = scrollY, S = stops(), last = S[S.length - 1];
    if (y > last.end + EPS) {                                   // in the footer: free, but don't overshoot back into a section
      return dir < 0 && y + delta < last.end ? last.end : null;
    }
    const i = S.findIndex((s, k) => y < (S[k + 1] ? S[k + 1].top - EPS : Infinity));
    const cur = S[Math.max(0, i)];
    if (dir > 0) {
      if (cur === last && y >= cur.end - EPS) return null;      // last section -> footer: free scroll
      if (y < cur.end - EPS && y >= cur.top - EPS && cur.end > cur.top) {   // inside a tall section
        if (cur.end - cur.top <= vh() * .7) return cur.end;            // moderately tall: one glide shows the rest
        return y + delta > cur.end ? cur.end : null;                    // very tall: scroll through it normally
      }
      const nxt = S[S.indexOf(cur) + 1];
      return nxt ? nxt.top : null;
    }
    if (y > cur.top + EPS && cur.end > cur.top) {               // inside a tall section going up
      if (cur.end - cur.top <= vh() * .7) return cur.top;
      return y + delta < cur.top ? cur.top : null;
    }
    if (y > cur.top + EPS) return cur.top;
    const prv = S[S.indexOf(cur) - 1];
    return prv ? prv.end : null;                                // land on the bottom of a tall previous section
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
