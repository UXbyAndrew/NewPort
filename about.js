/* About — reveals and gentle photo drift. No dependencies. */
(() => {
  document.documentElement.classList.add('js');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const y = document.querySelector('[data-year]'); if (y) y.textContent = new Date().getFullYear();


  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('[data-r]').forEach(el => io.observe(el));

  // Beyond design: pick a role, or flick the photo deck
  const sec = document.querySelector('[data-deck]');
  if (sec) {
    const deck = sec.querySelector('[data-stack]');
    const cards = [...deck.querySelectorAll('.card')];
    const btns = [...sec.querySelectorAll('.role-btn')];
    const line = sec.querySelector('[data-line]');
    const POS = [ [0, 0, -2, 1], [16, 10, 4, .965], [-14, 18, -6, .93], [20, 26, 7, .9] ];
    let order = cards.map((_, i) => i);           // order[0] = card on top
    const layout = () => order.forEach((ci, pos) => {
      const c = cards[ci], [x, y, r, s] = POS[pos];
      c.style.setProperty('--x', x + 'px'); c.style.setProperty('--y', y + 'px');
      c.style.setProperty('--r', r + 'deg'); c.style.setProperty('--s', s);
      c.style.zIndex = 10 - pos;
      c.setAttribute('aria-hidden', pos === 0 ? 'false' : 'true');
    });
    const sync = () => {
      const top = order[0];
      btns.forEach((b, i) => { const on = i === top; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
      line.classList.add('is-swap');
      setTimeout(() => { line.textContent = cards[top].dataset.line; line.classList.remove('is-swap'); }, reduced ? 0 : 180);
    };
    let busy = false;
    const bringToTop = (ci, dir = 1) => {
      if (busy || order[0] === ci) return;
      const out = cards[order[0]];
      order = cards.map((_, k) => (ci + k) % cards.length);   // keep the deck in role order behind the new top card
      sync();
      if (reduced) { layout(); return; }
      busy = true;
      // the old top card flies out, then tucks in behind the stack
      out.classList.add('is-fling');
      out.style.setProperty('--x', (dir * 115) + '%'); out.style.setProperty('--r', (dir * 16) + 'deg');
      setTimeout(() => { out.classList.remove('is-fling'); layout(); busy = false; }, 380);
      cards.forEach(c => { if (c !== out) { const pos = order.indexOf(cards.indexOf(c)); c.style.zIndex = 10 - pos; } });
      order.forEach((ci2, pos) => { const c = cards[ci2]; if (c === out) return; const [x, y, r, s] = POS[pos];
        c.style.setProperty('--x', x + 'px'); c.style.setProperty('--y', y + 'px'); c.style.setProperty('--r', r + 'deg'); c.style.setProperty('--s', s); });
      out.style.zIndex = 11;
    };
    const next = (dir = 1) => bringToTop(order[1], dir);
    btns.forEach((b, i) => b.addEventListener('click', () => bringToTop(i)));
    sec.querySelector('[data-next]').addEventListener('click', () => next(1));
    btns.forEach((b, i) => b.addEventListener('keydown', e => {
      const k = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
      if (!k) return; e.preventDefault();
      const t = btns[(i + k + btns.length) % btns.length]; t.focus(); t.click();
    }));
    // drag / swipe the top card
    let drag = null;
    deck.addEventListener('pointerdown', e => {
      const top = cards[order[0]];
      if (busy || !top.contains(e.target)) return;
      drag = { x0: e.clientX, y0: e.clientY, dx: 0, card: top, moved: false };
      top.classList.add('is-drag'); top.setPointerCapture(e.pointerId);
    });
    deck.addEventListener('pointermove', e => {
      if (!drag) return;
      drag.dx = e.clientX - drag.x0; const dy = (e.clientY - drag.y0) * .25;
      if (Math.abs(drag.dx) > 4) drag.moved = true;
      drag.card.style.setProperty('--x', drag.dx + 'px'); drag.card.style.setProperty('--y', dy + 'px');
      drag.card.style.setProperty('--r', (-2 + drag.dx * .06) + 'deg');
    });
    const end = () => {
      if (!drag) return;
      const { dx, card, moved } = drag; drag = null;
      card.classList.remove('is-drag');
      if (Math.abs(dx) > 70) next(dx > 0 ? 1 : -1);
      else if (!moved) next(1);                       // a plain tap also flips to the next photo
      else layout();
    };
    deck.addEventListener('pointerup', end); deck.addEventListener('pointercancel', end);
    layout();
  }

  if (reduced) return;
  // photos drift a little slower than the page
  const drift = [...document.querySelectorAll('[data-drift]')];
  let ticking = false;
  const frame = () => {
    ticking = false;
    const vh = innerHeight;
    drift.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const c = (r.top + r.height / 2 - vh / 2) / vh;
      el.querySelector('img').style.setProperty('--dy', (c * -5).toFixed(2) + '%');
    });
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  // travel strip slides sideways while its section is pinned
  const tr = document.querySelector('[data-travel]'), strip = document.querySelector('[data-strip]');
  const slide = () => {
    if (!tr || innerWidth <= 860) return;
    const r = tr.getBoundingClientRect(), len = tr.offsetHeight - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / Math.max(len, 1)));
    const dist = Math.max(strip.scrollWidth - innerWidth, 0);
    strip.style.transform = `translate3d(${(-p * dist).toFixed(1)}px,0,0)`;
  };
  addEventListener('scroll', () => requestAnimationFrame(slide), { passive: true });
  addEventListener('resize', slide);
  slide();
  frame();
})();
