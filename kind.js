/* Homepage testimonials: two drifting rows you can also swipe.
   - Both rows drift on their own (top left, bottom right) and can be dragged, swiped or trackpad-scrolled.
   - Both rows behave the same: on release they settle with a card centred.
   - Only one card is ever active: the centred card of the row you used last (the top row to begin with).
     Every other card fades back, and the avatars index that same row.
   - Clicking an avatar (or arrow keys on them) glides that person's card to the centre of that row.
   - Interaction pauses the drift; it eases back in after a short idle.
   - Reduced motion: no drift, glides become instant jumps, swiping still works. */
(() => {
  const CFG = {
    drift: 0.35,          // px per frame at rest
    scrollBoost: 0.12,    // extra drift from page-scroll speed
    resumeAfter: 4000,    // ms idle before drift returns
    rampIn: 1600,         // ms for drift to ease back to full speed
    glide: 650,           // ms for a snap / avatar glide
    throwK: 14,           // how far a fling carries (frames of release velocity)
    dragThreshold: 6      // px before a press becomes a drag
  };

  const section = document.querySelector('#kind-words');
  const source = [...document.querySelectorAll('[data-quote-source] .quote')];
  const rows = [...document.querySelectorAll('[data-quotes]')];
  if (!section || !source.length || !rows.length) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ease = t => 1 - Math.pow(1 - t, 4);
  const n = source.length;

  /* Build: every row carries all quotes (3 copies for a seamless loop); the bottom row starts halfway round */
  rows.forEach((row, r) => {
    const off = r ? Math.ceil(n / 2) : 0;
    for (let copy = 0; copy < 3; copy++) {
      const set = document.createElement('div');
      set.className = 'kind__set';
      if (copy !== 1 || r) set.setAttribute('aria-hidden', 'true');   // screen readers get one copy, in the top row
      for (let k = 0; k < n; k++) {
        const i = (k + off) % n;
        const q = source[i].cloneNode(true);
        q.dataset.i = i;
        set.appendChild(q);
      }
      row.appendChild(set);
    }
    row.setAttribute('data-cursor', 'Drag');
    row.querySelectorAll('img').forEach(img => { img.draggable = false; });
  });

  /* Avatars become the index */
  const facesWrap = section.querySelector('.proof__faces');
  const srcName = q => q.querySelector('strong').textContent.trim();
  const srcImg = q => (q.querySelector('img').getAttribute('src') || '').split('/').pop();
  let faces = [];
  if (facesWrap) {
    facesWrap.removeAttribute('aria-hidden');
    facesWrap.setAttribute('role', 'group');
    facesWrap.setAttribute('aria-label', 'Choose a testimonial');
    [...facesWrap.querySelectorAll('img')].forEach(img => {
      const file = (img.getAttribute('src') || '').split('/').pop();
      const i = source.findIndex(q => srcImg(q) === file);
      if (i < 0) return;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'proof__face';
      b.dataset.i = i;
      b.setAttribute('aria-label', `Show ${srcName(source[i])}'s testimonial`);
      b.setAttribute('data-cursor', srcName(source[i]).split(' ')[0]);
      img.replaceWith(b);
      b.appendChild(img);
      faces[i] = b;
    });
    faces = [...facesWrap.querySelectorAll('.proof__face')];   // keyboard order = visual order
  }

  /* Row state */
  const S = rows.map((row, r) => ({
    row, dir: r ? 1 : -1, pos: 0, setW: 0,
    glide: null,                 // {from, to, t0, dur}
    drag: null,                  // {id, x0, y0, pos0, lastX, lastT, v, live}
    hover: false, activeEl: null
  }));
  const top = S[0];
  let lead = top;                // the row the avatars follow
  const zoomOf = el => parseFloat((el.closest('.fit-inner') || {}).style?.zoom) || 1;

  const measure = () => S.forEach(s => { s.setW = s.row.firstElementChild.offsetWidth; });
  const wrap = s => {                       // keep pos inside the middle copy so both sides always have cards
    if (!s.setW) return;
    while (s.pos > -s.setW) s.pos -= s.setW;
    while (s.pos <= -2 * s.setW) s.pos += s.setW;
  };
  const apply = s => { s.row.style.transform = `translate3d(${s.pos.toFixed(2)}px,0,0)`; };

  // screen-px distance from a row's card to the centre of the screen, for card index i (nearest copy) or any card
  const nearest = (s, i) => {
    const mid = innerWidth / 2;
    let best = null, bestD = Infinity;
    s.row.querySelectorAll('.quote').forEach(q => {
      if (i != null && +q.dataset.i !== i) return;
      const r = q.getBoundingClientRect();
      const d = mid - (r.left + r.width / 2);
      if (Math.abs(d) < Math.abs(bestD)) { bestD = d; best = q; }
    });
    return { card: best, d: bestD };
  };

  let lastInput = -1e9;
  const touch = () => { lastInput = performance.now(); };
  const glideTo = (s, to, dur = CFG.glide) => {
    if (reduced || dur <= 0) { s.pos = to; s.glide = null; wrap(s); apply(s); return; }
    s.glide = { from: s.pos, to, t0: performance.now(), dur };
  };
  // centre card index i (or whichever is nearest) in row s, optionally from a projected position
  const snap = (s, i = null, projected = s.pos, dur) => {
    const was = s.pos;
    s.pos = projected; apply(s);
    const { d } = nearest(s, i);
    s.pos = was; apply(s);
    glideTo(s, projected + d / zoomOf(s.row), dur);
  };

  /* Active card in each row + avatar index for the lead row */
  let active = -1;
  const setActive = () => {
    S.forEach(s => {
      const card = s === lead ? nearest(s).card : null;   // only one active card in the whole section
      if (card === s.activeEl) return;
      if (s.activeEl) s.activeEl.classList.remove('is-active');
      s.activeEl = card;
      if (card) card.classList.add('is-active');
    });
    const i = lead.activeEl ? +lead.activeEl.dataset.i : -1;
    if (i === active) return;
    active = i;
    faces.forEach(f => {
      const on = +f.dataset.i === i;
      f.classList.toggle('is-on', on);
      f.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  };

  /* Pointer drag / touch swipe (vertical page scroll is left to the browser) */
  S.forEach(s => {
    const row = s.row;
    row.style.touchAction = 'pan-y';
    row.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') s.hover = true; });
    row.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') s.hover = false; });
    row.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      lead = s;
      s.drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, pos0: s.pos, lastX: e.clientX, lastT: e.timeStamp, v: 0, live: false };
    });
    row.addEventListener('pointermove', e => {
      const d = s.drag; if (!d || d.id !== e.pointerId) return;
      const dx = e.clientX - d.x0, dy = e.clientY - d.y0;
      if (!d.live) {
        if (Math.abs(dy) > CFG.dragThreshold && Math.abs(dy) > Math.abs(dx)) { s.drag = null; return; }   // it's a page scroll
        if (Math.abs(dx) < CFG.dragThreshold) return;
        d.live = true; s.glide = null;
        row.setPointerCapture(e.pointerId);
        section.classList.add('is-dragging');
      }
      const z = zoomOf(row);
      const dt = Math.max(1, e.timeStamp - d.lastT);
      d.v = 0.7 * d.v + 0.3 * ((e.clientX - d.lastX) / z) / dt * 16.7;   // px per frame
      d.lastX = e.clientX; d.lastT = e.timeStamp;
      s.pos = d.pos0 + dx / z;
      touch();
    });
    const end = e => {
      const d = s.drag; if (!d || d.id !== e.pointerId) return;
      s.drag = null;
      section.classList.remove('is-dragging');
      if (!d.live) return;
      touch();
      const v = e.timeStamp - d.lastT > 80 ? 0 : d.v;                  // a pause before letting go = no fling
      const projected = s.pos + v * CFG.throwK;
      snap(s, null, projected);
    };
    row.addEventListener('pointerup', end);
    row.addEventListener('pointercancel', end);

    /* Trackpad: sideways two-finger swipe */
    let wheelT;
    row.addEventListener('wheel', e => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || e.ctrlKey) return;   // vertical = page scroll
      e.preventDefault();                                                   // also blocks browser back/forward swipe here
      lead = s;
      s.glide = null;
      s.pos -= e.deltaX / zoomOf(row);
      touch();
      clearTimeout(wheelT);
      wheelT = setTimeout(() => snap(s), 140);
    }, { passive: false });
  });

  /* Avatars: click or arrow keys */
  const choose = i => { touch(); snap(lead, i); };
  faces.forEach((f, k) => {
    f.addEventListener('click', () => choose(+f.dataset.i));
    f.addEventListener('keydown', e => {
      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      const next = faces[(k + step + faces.length) % faces.length];
      next.focus();
      choose(+next.dataset.i);
    });
  });

  /* Frame loop */
  let lastY = scrollY, vel = 0, inView = true;
  new IntersectionObserver(([en]) => { inView = en.isIntersecting; }, { rootMargin: '200px 0px' }).observe(section);

  const frame = now => {
    const dy = scrollY - lastY; lastY = scrollY;
    vel += (dy - vel) * 0.12;
    if (inView) {
      const idle = now - lastInput;
      const ramp = reduced ? 0 : Math.min(1, Math.max(0, (idle - CFG.resumeAfter) / CFG.rampIn));
      S.forEach(s => {
        if (s.glide) {
          const g = s.glide, p = Math.min(1, (now - g.t0) / g.dur);
          s.pos = g.from + (g.to - g.from) * ease(p);
          if (p >= 1) s.glide = null;
        } else if (!s.drag?.live && !s.hover && ramp > 0) {
          s.pos += s.dir * (CFG.drift + Math.abs(vel) * CFG.scrollBoost) * ease(ramp);
        }
        if (!s.glide) wrap(s);
        apply(s);
      });
      setActive();
    }
    requestAnimationFrame(frame);
  };

  const start = () => {
    measure();
    S.forEach(s => { s.pos = -s.setW; wrap(s); apply(s); });
    S.forEach((s, r) => snap(s, r ? null : 0, s.pos, 0));
    lastInput = performance.now() - CFG.resumeAfter + 1200;   // a short beat before the drift starts
    requestAnimationFrame(frame);
  };
  start();
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { measure(); S.forEach(wrap); }, 160); });
  // fonts and the fit-to-screen zoom change card widths after start: re-centre if nobody has touched it yet
  let touched = false;
  ['pointerdown', 'wheel', 'keydown'].forEach(t => section.addEventListener(t, () => { touched = true; }, { passive: true }));
  const settle = () => { measure(); if (!touched) S.forEach((s, r) => snap(s, r ? null : (active < 0 ? 0 : active), s.pos, 0)); };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setTimeout(settle, 200));
  addEventListener('load', () => setTimeout(settle, 200));
})();
