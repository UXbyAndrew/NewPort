/* UXbyAndrew — interactions. No dependencies. */
(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  const yearEl = $('[data-year]');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Split text into masked words ---------- */
  $$('[data-split]').forEach(el => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    const accent = +(el.dataset.accent || 0);
    el.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true"><span class="wi${i < accent ? ' accent' : ''}" style="--d:${i}">${w}</span></span>`).join(' ');
  });

  /* Words for scroll-highlight paragraphs */
  $$('[data-highlight]').forEach(el => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map(w => `<span class="hw" aria-hidden="true">${w}</span>`).join(' ');
  });

  /* Stagger hero intro elements */
  $$('[data-intro]').forEach((el, i) => el.style.setProperty('--d', i));

  /* ---------- Testimonial marquee rows ---------- */
  const source = $$('[data-quote-source] .quote');
  const rows = $$('[data-quotes]');
  if (source.length && rows.length) {
    const half = Math.ceil(source.length / 2);
    const groups = rows.length > 1 ? [source.slice(0, half), source.slice(half)] : [source];   // one row = every quote
    rows.forEach((row, r) => {
      const items = groups[r] || source;
      for (let copy = 0; copy < 3; copy++) {
        const set = document.createElement('div');
        set.className = 'kind__set';
        if (copy > 0) set.setAttribute('aria-hidden', 'true');
        items.forEach(q => set.appendChild(q.cloneNode(true)));
        row.appendChild(set);
      }
    });
  }

  /* ---------- Loader → intro ---------- */
  const loader = $('.loader');
  const countEl = $('[data-loader-count]');
  let seen = false;
  try { seen = localStorage.getItem('uxba-seen') === '1' || sessionStorage.getItem('uxba-seen') === '1'; } catch (e) { /* storage blocked */ }

  const startIntro = () => {
    root.classList.add('is-ready');
    if (loader) {
      loader.classList.add('is-done');
      setTimeout(() => loader.classList.add('is-gone'), 750);
    }
    try { localStorage.setItem('uxba-seen', '1'); } catch (e) { /* ignore */ }
  };

  if (!loader || reduced || seen) {
    if (loader) loader.classList.add('is-gone');
    requestAnimationFrame(() => root.classList.add('is-ready'));
  } else {
    const t0 = performance.now();
    const dur = 600;
    const tick = now => {
      const p = clamp((now - t0) / dur, 0, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      countEl.textContent = Math.round(eased * 100);
      if (p < 1) requestAnimationFrame(tick);
      else setTimeout(startIntro, 80);
    };
    requestAnimationFrame(tick);
  }

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });
  $$('[data-reveal], [data-split], .project').forEach(el => io.observe(el));



  /* ---------- Scroll-driven frame loop ---------- */
  const progress = $('.progress');
  const marquees = $$('[data-marquee]');
  const quoteRows = rows;
  const projects = $$('.project');
  const highlights = $$('[data-highlight]');
  const parallaxEls = $$('[data-parallax]');
  const contactTitle = $('[data-contact-title]');

  projects.forEach((p, i) => p.style.setProperty('--n', i));


  // Duplicate marquee content for a seamless loop
  marquees.forEach(m => {
    const g = m.firstElementChild;
    for (let i = 0; i < 3; i++) { const c = g.cloneNode(true); c.setAttribute('aria-hidden', 'true'); m.appendChild(c); }
  });
  const mqX = marquees.map(() => 0);

  let lastY = scrollY, velocity = 0;
  const rowX = quoteRows.map(() => 0);
  const hoverPaused = quoteRows.map(() => false);
  quoteRows.forEach((row, i) => {
    row.addEventListener('mouseenter', () => { hoverPaused[i] = true; });
    row.addEventListener('mouseleave', () => { hoverPaused[i] = false; });
  });

  const isWide = () => innerWidth > 760;

  const frame = () => {
    const y = scrollY;
    const vh = innerHeight;
    const dy = y - lastY;
    lastY = y;
    velocity = lerp(velocity, dy, 0.12);

    // progress bar
    const max = document.documentElement.scrollHeight - vh;
    progress.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);



    if (!reduced) {
      // marquee reacts to scroll velocity
      marquees.forEach((m, i) => {
        const w = m.firstElementChild.offsetWidth;
        const speed = +(m.dataset.speed || 0.6);
        mqX[i] -= speed + Math.abs(velocity) * 0.35;
        if (-mqX[i] >= w) mqX[i] += w;
        m.style.transform = `translate3d(${mqX[i].toFixed(1)}px,0,0) skewX(${clamp(-velocity * 0.15, -8, 8).toFixed(2)}deg)`;
      });
      quoteRows.forEach((row, i) => {
        const set = row.firstElementChild; if (!set) return;
        const w = set.offsetWidth;
        if (!hoverPaused[i]) rowX[i] -= (0.35 + Math.abs(velocity) * 0.12);
        if (-rowX[i] >= w) rowX[i] += w;
        // even rows drift left, odd rows drift right
        const x = i % 2 ? -w - rowX[i] : rowX[i];
        row.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      });

      // stacked project cards scale back as the next one covers them
      if (isWide()) {
        projects.forEach((p, i) => {
          const next = projects[i + 1];
          const link = p.firstElementChild;
          if (!next) { link.style.setProperty('--s', 1); link.style.setProperty('--b', 1); return; }
          const a = p.getBoundingClientRect();
          const b = next.getBoundingClientRect();
          const t = clamp(1 - (b.top - a.top) / Math.max(a.height, 1), 0, 1);
          link.style.setProperty('--s', (1 - t * 0.06).toFixed(4));
          link.style.setProperty('--b', (1 - t * 0.35).toFixed(4));
        });
      }

      // parallax images
      parallaxEls.forEach(el => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const c = (r.top + r.height / 2 - vh / 2) / vh;
        el.style.transform = `translate3d(0, ${(-c * (+el.dataset.parallax || 0.1) * 100).toFixed(2)}%, 0)`;
      });

      // contact title drifts apart as it enters
      if (contactTitle) {
        const r = contactTitle.getBoundingClientRect();
        const t = clamp(1 - r.top / vh, 0, 1);
        const [a, b] = contactTitle.children;
        a.style.transform = `translateX(${((1 - t) * -6).toFixed(2)}vw)`;
        b.style.transform = `translateX(${((1 - t) * 6).toFixed(2)}vw)`;
      }
    }

    // scroll-highlighted words
    highlights.forEach(el => {
      const r = el.getBoundingClientRect();
      const t = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.35), 0, 1);
      const words = el.children, n = words.length, lit = Math.round(t * n);
      for (let i = 0; i < n; i++) words[i].classList.toggle('on', reduced || i < lit);
    });


    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  /* ---------- Custom cursor ---------- */
  const cursor = $('.cursor');
  if (cursor && finePointer && !reduced) {
    root.classList.add('has-cursor');
    const label = $('.cursor__label', cursor);
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; }, { passive: true });
    const loop = () => {
      cx = lerp(cx, x, 0.22); cy = lerp(cy, y, 0.22);
      cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(loop);
    };
    loop();
    document.addEventListener('pointerover', e => {
      const labelled = e.target.closest('[data-cursor]');
      cursor.classList.toggle('is-label', !!labelled);
      if (labelled) label.textContent = labelled.dataset.cursor;
    });
    document.addEventListener('pointerleave', () => cursor.style.opacity = 0);
    document.addEventListener('pointerenter', () => cursor.style.opacity = 1);
  }

  /* ---------- Magnetic elements ---------- */
  if (finePointer && !reduced) {
    $$('[data-magnetic]').forEach(el => {
      const strength = el.classList.contains('orb') ? 0.35 : 0.25;
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const mx = e.clientX - (r.left + r.width / 2);
        const my = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${mx * strength}px, ${my * strength}px)`;
      });
      el.addEventListener('pointerleave', () => {
        el.style.transition = 'transform .7s cubic-bezier(.22,1,.36,1), background .3s, color .3s';
        el.style.transform = '';
        setTimeout(() => { el.style.transition = ''; }, 700);
      });
    });
  }


  /* ---------- Rotating hero word (pauses on the hovered project's word) ---------- */
  const rot = $('[data-rotator]');
  if (rot) {
    const items = [...rot.children];
    let idx = 0, held = false;
    const fit = () => { rot.style.width = Math.ceil(items[idx].getBoundingClientRect().width) + 'px'; };
    const show = n => {
      if (n === idx) return;
      const cur = items[idx], nxt = items[n];
      idx = n;
      cur.classList.remove('is-on'); cur.classList.add('is-out');
      nxt.classList.remove('is-out'); nxt.classList.add('is-on');
      fit();
      setTimeout(() => {
        if (cur === items[idx]) return;
        cur.style.transition = 'none'; cur.classList.remove('is-out'); void cur.offsetWidth; cur.style.transition = '';
      }, 950);
    };
    fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    addEventListener('resize', fit);
    if (!reduced) setTimeout(() => setInterval(() => { if (!held && !document.hidden) show((idx + 1) % items.length); }, 2800), 2200);
    $$('.reel__card[data-word]').forEach(card => {
      const n = items.findIndex(s => s.textContent === card.dataset.word);
      if (n < 0) return;
      const on = () => { held = true; show(n); };
      card.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') on(); });
      card.addEventListener('focus', on);
      card.addEventListener('pointerleave', () => { held = false; });
      card.addEventListener('blur', () => { held = false; });
    });
  }



  /* ---------- Hero glow follows pointer; case images tilt ---------- */
  if (finePointer && !reduced) {
    const glow = $('.hero__glow');
    const hero = $('.hero');
    if (glow && hero) {
      let gx = innerWidth * 0.75, gy = innerHeight * 0.45, tx = gx, ty = gy;
      hero.addEventListener('pointermove', e => {
        const r = hero.getBoundingClientRect();
        tx = e.clientX - r.left; ty = e.clientY - r.top;
      });
      const loop = () => {
        gx = lerp(gx, tx, 0.05); gy = lerp(gy, ty, 0.05);
        glow.style.setProperty('--gx', gx.toFixed(1) + 'px');
        glow.style.setProperty('--gy', gy.toFixed(1) + 'px');
        requestAnimationFrame(loop);
      };
      loop();
    }
    $$('.project__link').forEach(link => {
      const media = $('.project__media', link);
      link.addEventListener('pointermove', e => {
        const r = media.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        media.style.setProperty('--tx', (x * 8).toFixed(2) + 'deg');
        media.style.setProperty('--ty', (y * -8).toFixed(2) + 'deg');
      });
      link.addEventListener('pointerleave', () => {
        media.style.setProperty('--tx', '0deg');
        media.style.setProperty('--ty', '0deg');
      });
    });
  }

  /* ---------- Eyebrow labels decode into place ---------- */
  const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_-';
  $$('.eyebrow').forEach(eb => {
    const node = [...eb.childNodes].reverse().find(n => n.nodeType === 3 && n.textContent.trim());
    if (!node) return;
    const span = document.createElement('span');
    span.className = 'scr';
    span.textContent = node.textContent;
    eb.replaceChild(span, node);
    if (reduced) return;
    const final = span.textContent;
    const scrIO = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      scrIO.disconnect();
      const t0 = performance.now(), dur = 700;
      const run = now => {
        const p = clamp((now - t0) / dur, 0, 1);
        const settled = Math.floor(p * final.length);
        span.textContent = [...final].map((ch, i) => i < settled || ch === ' ' ? ch : glyphs[(Math.random() * glyphs.length) | 0]).join('');
        if (p < 1) requestAnimationFrame(run); else span.textContent = final;
      };
      requestAnimationFrame(run);
    }), { threshold: 1 });
    scrIO.observe(eb);
  });

  /* ---------- Hero reel: stats count up when a card opens ---------- */
  const countUp = (el, dur = 1100) => {
    const to = +el.dataset.to, pre = el.dataset.pre || '', suf = el.dataset.suf || '';
    if (reduced) { el.textContent = pre + to + suf; return; }
    cancelAnimationFrame(el._raf);
    const t0 = performance.now();
    const step = now => {
      const p = clamp((now - t0) / dur, 0, 1);
      el.textContent = pre + Math.round(to * (1 - Math.pow(1 - p, 4))) + suf;
      if (p < 1) el._raf = requestAnimationFrame(step); else el.textContent = pre + to + suf;
    };
    el._raf = requestAnimationFrame(step);
  };
  $$('.reel__card').forEach(card => {
    const nums = $$('[data-to]', card);
    if (!nums.length) return;
    const run = () => nums.forEach((n, i) => setTimeout(() => countUp(n), 150 + i * 80));
    card.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') run(); });
    card.addEventListener('pointerleave', () => nums.forEach(n => { cancelAnimationFrame(n._raf); n.textContent = (n.dataset.pre || '') + n.dataset.to + (n.dataset.suf || ''); }));
    card.addEventListener('focus', run);
  });

  /* ---------- Experience rows: floating preview ---------- */
  const preview = $('.preview');
  if (preview && finePointer && !reduced) {
    const pimg = $('img', preview);
    let px = 0, py = 0, tx = 0, ty = 0, lastPX = 0;
    addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; }, { passive: true });
    $$('.role[data-img]').forEach(role => {
      role.addEventListener('pointerenter', e => {
        if (!preview.classList.contains('is-on')) { px = e.clientX; py = e.clientY; }
        pimg.removeAttribute('srcset'); pimg.src = role.dataset.img;   // srcset would override src
        preview.classList.add('is-on');
      });
      role.addEventListener('pointerleave', () => preview.classList.remove('is-on'));
    });
    const loop = () => {
      px = lerp(px, tx + 40, 0.14); py = lerp(py, ty, 0.14);
      const tilt = clamp((px - lastPX) * 0.6, -10, 10); lastPX = px;
      preview.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`;
      requestAnimationFrame(loop);
    };
    loop();
  }

  /* ---------- Lightbox for case study images ---------- */
  const lb = $('.lightbox');
  if (lb && typeof lb.showModal === 'function') {
    const lbImg = $('img', lb);
    $$('[data-zoom]').forEach(btn => btn.addEventListener('click', () => {
      const img = $('img', btn);
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt;
      lb.showModal();
    }));
    lb.addEventListener('click', e => { if (e.target === lb || e.target === lbImg || e.target.closest('.lightbox__close')) lb.close(); });
  }

  /* ---------- Copy email ---------- */
  const toast = $('.toast');
  let toastTimer;
  const showToast = msg => {
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-on'), 2200);
  };
  $$('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
      showToast('Email copied. Talk soon!');
    } catch (e) {
      showToast(btn.dataset.copy);
    }
  }));
})();

/* Keep fitted headlines on their set lines: shrink the font if any line would overflow */
(() => {
  const els = [...document.querySelectorAll('[data-fit]')];
  if (!els.length) return;
  const fit = () => els.forEach(el => {
    el.style.fontSize = '';
    const lines = [...el.querySelectorAll('.hl')];
    const avail = el.clientWidth;
    const widest = Math.max(...lines.map(l => l.scrollWidth));
    if (widest > avail) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * avail / widest * .98).toFixed(1) + 'px';
  });
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fit, 100); });
})();

/* Section headlines never run past their line limit: shrink until they fit */
(() => {
  const els = [...document.querySelectorAll('[data-max-lines]')];
  if (!els.length) return;
  const fit = () => els.forEach(el => {
    el.style.fontSize = '';
    const max = +el.dataset.maxLines;
    let size = parseFloat(getComputedStyle(el).fontSize);
    const lineH = () => { const lh = parseFloat(getComputedStyle(el).lineHeight); return isNaN(lh) ? size * 1.1 : lh; };
    let guard = 40;
    const z = () => el.currentCSSZoom || 1;                         // measure in the element's own (unzoomed) units
    while (el.getBoundingClientRect().height / z() > lineH() * (max + .6) && size > 22 && guard--) {   // .6 of a line of slack for taller italic words
      size -= 1.5; el.style.fontSize = size + 'px';
    }
  });
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fit, 120); });
})();

/* Hero "I keep it human.": light-blue spotlight under the cursor (text colour only) */
(() => {
  const el = document.querySelector('.hero__human');
  if (!el || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', (e.clientX - r.left).toFixed(1) + 'px');
    el.style.setProperty('--my', (e.clientY - r.top).toFixed(1) + 'px');
    el.classList.add('is-lit');
  });
  el.addEventListener('pointerleave', () => el.classList.remove('is-lit'));
})();

/* Testimonials + About: always fit one screen (down to a 640px-tall floor) by scaling their
   contents proportionally - same layout, just smaller when the screen is short. Desktop/tablet only. */
(() => {
  const MIN_H = 640, MIN_ZOOM = .8;                // never shrink text below 80%
  const secs = [...document.querySelectorAll('[data-fit-screen]')];
  if (!secs.length || !('zoom' in document.documentElement.style)) return;
  const inners = secs.map(sec => {
    const inner = document.createElement('div');
    inner.className = 'fit-inner';
    while (sec.firstChild) inner.appendChild(sec.firstChild);
    sec.appendChild(inner);
    return inner;
  });
  const fit = () => secs.forEach((sec, i) => {
    const inner = inners[i];
    inner.style.zoom = '';
    if (innerWidth <= 760) return;                                   // phones: normal scrolling layout
    const cs = getComputedStyle(sec);
    const avail = Math.max(innerHeight, MIN_H) - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    // scaling changes how text wraps, so converge on the right size in a few passes
    let z = 1;
    for (let k = 0; k < 6; k++) {
      const h = inner.getBoundingClientRect().height;
      if (h <= avail + 1 || z <= MIN_ZOOM) break;
      z = Math.max(MIN_ZOOM, z * avail / h - .004);
      inner.style.zoom = z.toFixed(3);
    }
  });
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setTimeout(fit, 150));
  addEventListener('load', fit);
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fit, 160); });
})();
