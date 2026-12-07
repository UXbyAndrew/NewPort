/* Brief page: reveal panels, and let four team cursors wander the palette. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('.panel, .txt, .ask').forEach(el => io.observe(el));

  const panel = document.querySelector('.crop--color');
  if (!panel) return;
  const curs = [...panel.querySelectorAll('.cur')];
  // each cursor drifts between a few resting spots, like people working in a shared file
  const spots = [
    [[.22, .3], [.36, .52], [.18, .62]],
    [[.62, .26], [.74, .44], [.58, .6]],
    [[.3, .74], [.48, .68], [.4, .82]],
    [[.7, .7], [.82, .56], [.64, .8]],
  ];
  const state = curs.map((c, i) => ({ c, k: 0, x: spots[i][0][0], y: spots[i][0][1], tx: spots[i][0][0], ty: spots[i][0][1], wait: 600 + i * 450 }));
  const place = () => {
    const w = panel.clientWidth, h = panel.clientHeight;
    state.forEach(s => { s.c.style.transform = `translate(${(s.x * w).toFixed(1)}px, ${(s.y * h).toFixed(1)}px)`; });
  };
  if (reduced) { place(); addEventListener('resize', place); return; }
  let last = performance.now(), running = false;
  const tick = now => {
    const dt = Math.min(64, now - last); last = now;
    state.forEach((s, i) => {
      s.wait -= dt;
      if (s.wait <= 0) { s.k = (s.k + 1) % spots[i].length; [s.tx, s.ty] = spots[i][s.k]; s.wait = 1600 + Math.random() * 1800; }
      s.x += (s.tx - s.x) * .045; s.y += (s.ty - s.y) * .045;
    });
    place();
    if (running) requestAnimationFrame(tick);
  };
  new IntersectionObserver(es => { running = es[0].isIntersecting; if (running) { last = performance.now(); requestAnimationFrame(tick); } }).observe(panel);
  place();
})();
