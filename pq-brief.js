/* Pre-Quote brief: the homepage toggle, the looping path, the shifts reveal. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const watch = (el, fn, threshold = .4) => el && new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { fn(); o.disconnect(); } }), { threshold }).observe(el);

  // exhibit A: bars grow in; one button takes the homepage off the scale
  const bars = document.querySelector('[data-bars]');
  if (bars) {
    watch(bars, () => bars.classList.add('is-in'));
    const tog = bars.querySelector('[data-tog]'), note = bars.querySelector('[data-note]');
    tog.addEventListener('click', () => {
      const off = bars.classList.toggle('is-off');
      tog.setAttribute('aria-pressed', off);
      tog.textContent = off ? 'Show the homepage' : 'Hide the homepage';
      note.textContent = off ? 'Without it, a tight cluster appears: services, the calculator, costs, sizes.' : 'The homepage dwarfs everything.';
    });
  }

  // the loop: walk the path once, ticking a question off at each meaningful hop
  const loop = document.querySelector('[data-loop]');
  if (loop) {
    const steps = [...loop.querySelectorAll('.loop__path li')], qs = [...loop.querySelectorAll('.loop__qs li')];
    const finish = () => { steps.forEach(s => s.classList.add('is-past')); steps[steps.length - 1].classList.add('is-on'); qs.forEach(q => q.classList.add('is-done')); loop.classList.add('is-done'); };
    watch(loop, () => {
      if (reduced) { finish(); return; }
      steps.forEach((s, i) => setTimeout(() => {
        steps.forEach((x, k) => { x.classList.toggle('is-on', k === i); x.classList.toggle('is-past', k < i); });
        if (s.dataset.q) qs[+s.dataset.q].classList.add('is-done');
        if (i === steps.length - 1) setTimeout(() => loop.classList.add('is-done'), 500);
      }, 400 + i * 750));
    }, .55);
  }

  // shifts: rise in together
  const shifts = document.querySelector('[data-shifts]');
  watch(shifts, () => shifts.classList.add('is-in'), .15);
})();
