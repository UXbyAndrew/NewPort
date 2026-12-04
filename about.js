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
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const deck = sec.querySelector('[data-stack]');
    const cards = [...deck.querySelectorAll('.card')];
    const btns = [...sec.querySelectorAll('.role-btn')];
    const segs = [...sec.querySelectorAll('.seg')];
    const line = sec.querySelector('.deck-sec__line');   // optional; the description line was removed
    const count = sec.querySelector('[data-count]');
    const playBtn = sec.querySelector('[data-play]');
    const N = cards.length, DUR = 5200;
    cards.forEach((c, i) => c.querySelector('figcaption').dataset.n = String(i + 1).padStart(2, '0') + ' / ' + String(N).padStart(2, '0'));
    const POS = [ [0, 0, -2, 1], [16, 10, 4, .965], [-14, 18, -6, .93], [20, 26, 7, .9] ];
    let order = cards.map((_, i) => i);
    const layout = () => order.forEach((ci, pos) => {
      const c = cards[ci], [x, y, r, s] = POS[pos];
      c.style.setProperty('--x', x + 'px'); c.style.setProperty('--y', y + 'px');
      c.style.setProperty('--r', r + 'deg'); c.style.setProperty('--s', s);
      c.style.zIndex = 10 - pos;
      c.setAttribute('aria-hidden', pos === 0 ? 'false' : 'true');
    });

    /* ----- autoplay: only while on screen, untouched, and motion is welcome ----- */
    let timer = 0, inView = false, hold = false, userPaused = reduced, idleUntil = 0;
    const canPlay = () => inView && !hold && !userPaused && performance.now() > idleUntil;
    const schedule = () => {
      clearTimeout(timer);
      sec.classList.toggle('is-playing', !userPaused);
      sec.classList.toggle('is-paused', !canPlay());
      // restart the fill animation on the active segment
      const on = segs[order[0]]; const bar = on && on.querySelector('i');
      if (bar) { bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; }
      if (canPlay()) timer = setTimeout(() => next(1, true), DUR);
    };
    const touched = () => { idleUntil = performance.now() + 9000; schedule(); setTimeout(schedule, 9100); };

    const sync = () => {
      const top = order[0];
      btns.forEach((b, i) => { const on = i === top; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
      segs.forEach((s, i) => { s.classList.toggle('is-on', i === top); s.classList.toggle('is-done', i < top); });
      count.textContent = String(top + 1).padStart(2, '0');
      if (line) {
        line.classList.add('is-swap');
        setTimeout(() => { line.textContent = cards[top].dataset.line; line.classList.remove('is-swap'); }, reduced ? 0 : 180);
      }
    };
    let busy = false;
    const bringToTop = (ci, dir = 1) => {
      if (busy || order[0] === ci) return;
      const out = cards[order[0]];
      out.classList.remove('is-tilt'); out.style.removeProperty('--tx'); out.style.removeProperty('--ty');
      cards.forEach(c => c.classList.remove('is-peek'));
      order = cards.map((_, k) => (ci + k) % N);
      sync(); schedule();
      if (reduced) { layout(); return; }
      busy = true;
      out.classList.add('is-fling'); out.style.zIndex = 11;
      out.style.setProperty('--x', (dir * 115) + '%'); out.style.setProperty('--r', (dir * 16) + 'deg');
      order.forEach((c2, pos) => { const c = cards[c2]; if (c === out) return; const [x, y, r, s] = POS[pos];
        c.style.zIndex = 10 - pos; c.style.setProperty('--x', x + 'px'); c.style.setProperty('--y', y + 'px'); c.style.setProperty('--r', r + 'deg'); c.style.setProperty('--s', s); });
      setTimeout(() => { out.classList.remove('is-fling'); layout(); busy = false; }, 380);
    };
    const next = (dir = 1, auto = false) => { if (!auto) touched(); bringToTop(order[1], dir); };
    const go = (i, dir = 1) => { touched(); bringToTop(i, dir); };

    btns.forEach((b, i) => {
      b.addEventListener('click', () => go(i));
      b.addEventListener('keydown', e => {
        const k = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
        if (!k) return; e.preventDefault();
        const t = btns[(i + k + N) % N]; t.focus(); t.click();
      });
      // hover a role: its photo peeks out from behind the stack
      if (fine) {
        b.addEventListener('pointerenter', () => { if (order[0] !== i && !busy) cards[i].classList.add('is-peek'); });
        b.addEventListener('pointerleave', () => cards[i].classList.remove('is-peek'));
      }
    });
    segs.forEach((s, i) => s.addEventListener('click', () => go(i, i > order[0] ? 1 : -1)));
    sec.querySelector('[data-next]').addEventListener('click', () => next(1));
    if (playBtn) playBtn.addEventListener('click', () => {
      userPaused = !userPaused;
      playBtn.setAttribute('aria-pressed', userPaused); playBtn.setAttribute('aria-label', userPaused ? 'Play slideshow' : 'Pause slideshow');
      idleUntil = 0; schedule();
    });

    // hovering or focusing anywhere in the section holds the slideshow
    sec.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hold = true; schedule(); } });
    sec.addEventListener('pointerleave', () => { hold = false; schedule(); });
    sec.addEventListener('focusin', () => { hold = true; schedule(); });
    sec.addEventListener('focusout', e => { if (!sec.contains(e.relatedTarget)) { hold = false; schedule(); } });

    // tilt + light sheen on the top photo, following the cursor
    if (fine && !reduced) {
      deck.addEventListener('pointermove', e => {
        if (drag || busy) return;
        const c = cards[order[0]], r = c.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5;
        c.classList.add('is-tilt');
        c.style.setProperty('--tx', (nx * 10).toFixed(2) + 'deg'); c.style.setProperty('--ty', (-ny * 8).toFixed(2) + 'deg');
        c.style.setProperty('--gx', ((nx + .5) * 100).toFixed(1) + '%'); c.style.setProperty('--gy', ((ny + .5) * 100).toFixed(1) + '%');
      });
      deck.addEventListener('pointerleave', () => { const c = cards[order[0]]; c.classList.remove('is-tilt'); c.style.removeProperty('--tx'); c.style.removeProperty('--ty'); });
    }

    // drag / swipe the top card
    let drag = null;
    deck.addEventListener('pointerdown', e => {
      const top = cards[order[0]];
      if (busy || !top.contains(e.target)) return;
      top.classList.remove('is-tilt'); top.style.removeProperty('--tx'); top.style.removeProperty('--ty');
      drag = { x0: e.clientX, y0: e.clientY, dx: 0, card: top, moved: false };
      top.classList.add('is-drag'); top.setPointerCapture(e.pointerId);
      hold = true; schedule();
    });
    deck.addEventListener('pointermove', e => {
      if (!drag) return;
      drag.dx = e.clientX - drag.x0; const dy = (e.clientY - drag.y0) * .25;
      if (Math.abs(drag.dx) > 4) drag.moved = true;
      drag.card.style.setProperty('--x', drag.dx + 'px'); drag.card.style.setProperty('--y', dy + 'px');
      drag.card.style.setProperty('--r', (-2 + drag.dx * .06) + 'deg');
      // the card underneath rises a little as you pull
      const under = cards[order[1]], k = Math.min(1, Math.abs(drag.dx) / 140);
      under.style.setProperty('--s', (.965 + .035 * k).toFixed(3)); under.style.setProperty('--r', (4 - 6 * k).toFixed(2) + 'deg');
    });
    const end = e => {
      if (!drag) return;
      const { dx, card, moved } = drag; drag = null;
      card.classList.remove('is-drag');
      if (e && e.pointerType !== 'mouse') hold = false;
      if (Math.abs(dx) > 70) next(dx > 0 ? 1 : -1);
      else if (!moved) next(1);
      else { layout(); schedule(); }
    };
    deck.addEventListener('pointerup', end); deck.addEventListener('pointercancel', end);

    // first time the section shows up: a small nudge so people know the stack moves
    let nudged = false;
    new IntersectionObserver(es => es.forEach(en => {
      inView = en.intersectionRatio >= .45;
      if (inView && !nudged && !reduced) {
        nudged = true;
        const c = cards[order[0]];
        setTimeout(() => { c.classList.add('is-nudge'); cards[order[1]].classList.add('is-peek'); }, 500);
        setTimeout(() => { c.classList.remove('is-nudge'); cards[order[1]].classList.remove('is-peek'); }, 1600);
      }
      schedule();
    }), { threshold: [0, .45, .7] }).observe(sec);

    layout(); sync(); schedule();

    // keep every role on one line: shrink the role size if the longest won't fit its column
    const rolesBox = sec.querySelector('.roles');
    const fitRoles = () => {
      btns.forEach(b => { b.style.fontSize = ''; });
      if (innerWidth <= 860) return;
      const avail = rolesBox.clientWidth - 26;               // room for the active nudge
      const widest = Math.max(...btns.map(b => b.scrollWidth));
      if (widest > avail) { const fs = parseFloat(getComputedStyle(btns[0]).fontSize) * avail / widest; btns.forEach(b => { b.style.fontSize = fs.toFixed(1) + 'px'; }); }
    };
    fitRoles();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitRoles);
    let fitT; addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(fitRoles, 120); });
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
