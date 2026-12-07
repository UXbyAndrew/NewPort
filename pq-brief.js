/* Pre-Quote brief: the chart plays itself, the flow draws and traces the loop, the hops step in. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const watch = (el, fn, threshold = .45) => el && new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { fn(); o.disconnect(); } }), { threshold }).observe(el);

  // exhibit A: bars grow, then the homepage drops off the scale on its own; a switch to flip back and forth
  const bars = document.querySelector('[data-bars]');
  if (bars) {
    const btns = [...bars.querySelectorAll('[data-view]')], note = bars.querySelector('[data-note]');
    let touched = false;
    const set = off => {
      bars.classList.toggle('is-off', off);
      btns.forEach(b => { const on = (b.dataset.view === 'off') === off; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
      note.textContent = off ? 'Take it off the scale, and a tight cluster appears: services, the calculator, costs, sizes.' : 'The homepage dwarfs everything…';
    };
    btns.forEach(b => b.addEventListener('click', () => { touched = true; set(b.dataset.view === 'off'); }));
    watch(bars, () => { bars.classList.add('is-in'); if (!touched) setTimeout(() => { if (!touched) set(true); }, reduced ? 0 : 2600); });
  }

  // exhibit B: links draw in, then the loop lights up
  const flow = document.querySelector('[data-flow]');
  watch(flow, () => { flow.classList.add('is-in'); setTimeout(() => flow.classList.add('is-loop'), reduced ? 0 : 2100); });

  // the hops step in, one page at a time
  const hops = document.querySelector('[data-hops]');
  if (hops) {
    const bar = hops.querySelector('.meter__bar i'), n = hops.querySelectorAll('.hops__row li').length;
    watch(hops, () => {
      hops.classList.add('is-in');
      for (let k = 1; k <= n; k++) setTimeout(() => { bar.style.setProperty('--c', (k / n * 100) + '%'); if (k === n) hops.classList.add('is-ready'); }, reduced ? 0 : 350 * (k - 1) + 500);
    }, .4);
  }

  // the confidence model rises step by step
  const stairs = document.querySelector('[data-stairs]');
  watch(stairs, () => stairs.classList.add('is-in'), .3);
})();
