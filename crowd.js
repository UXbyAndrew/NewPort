/* Hero crowd: people walking past each other; a few get highlighted with the
   product that connects them. Canvas 2D, no dependencies. Figures are drawn
   procedurally and cached as sprites at a few blur levels (depth of field). */
(() => {
  const canvas = document.querySelector('[data-crowd]');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  const hero = canvas.closest('.hero');
  const copy = hero && hero.querySelector('.hero__copy');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Content ---------- */
  const PROJECTS = {
    pods:   { fill: '#8e1c22', text: '#ffffff', ink: '#8e1c22', stroke: '#8e1c22', label: 'PODS' },
    cirkul: { fill: '#a6dcf5', text: '#0d0d0f', ink: '#156a94', stroke: '#3aa3d6', label: 'Cirkul' },
    skillz: { fill: '#1d2f6f', text: '#ffffff', ink: '#1d2f6f', stroke: '#1d2f6f', label: 'SKILLZ' },
  };
  const PERSONAS = [
    { name: 'Dana K.',   role: 'Mover',                p: 'pods' },
    { name: 'Luis R.',   role: 'Getting a quote',      p: 'pods' },
    { name: 'Priya S.',  role: 'Storage customer',     p: 'pods' },
    { name: 'Jordan T.', role: 'First‑time buyer',     p: 'cirkul' },
    { name: 'Aisha M.',  role: 'Subscriber',           p: 'cirkul' },
    { name: 'Ben W.',    role: 'Gift shopper',         p: 'cirkul' },
    { name: 'Carla G.',  role: 'Small Business Owner', p: 'skillz' },
    { name: 'Marcus D.', role: 'Parent',               p: 'skillz' },
  ];

  /* ---------- Seeded random ---------- */
  let seed = 20261130;
  const rand = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const pick = a => a[Math.floor(rand() * a.length)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ease = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

  /* ---------- Figure sprites ---------- */
  const SW = 64, SH = 132, PAD = 16;           // sprite box in sprite units
  const FRAMES = 12;
  const BLUR = [1, 2.6, 4.2, 6.5];              // downscale factors = blur amount
  const GREY = '#26262b';
  const sprites = new Map();

  const limb = (g, x, y, a1, l1, a2, l2, w) => {
    const kx = x + Math.sin(a1) * l1, ky = y + Math.cos(a1) * l1;
    g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(kx, ky);
    g.lineTo(kx + Math.sin(a2) * l2, ky + Math.cos(a2) * l2); g.stroke();
  };
  const drawFigure = (g, frame, color) => {
    const ph = frame / FRAMES * Math.PI * 2;
    const s = Math.sin(ph), bob = Math.abs(Math.cos(ph)) * 2.2;
    const cx = PAD + SW / 2, top = PAD + 4 - bob;
    g.strokeStyle = color; g.fillStyle = color; g.lineCap = 'round'; g.lineJoin = 'round';
    // far limbs first, lighter
    g.globalAlpha = .55;
    limb(g, cx + 1, top + 72, -s * .5, 26, -s * .5 + Math.max(0, -s) * .7, 27, 10);
    limb(g, cx, top + 34, s * .55, 18, s * .55 - .35, 17, 7);
    g.globalAlpha = 1;
    // torso + head
    g.lineWidth = 17; g.beginPath(); g.moveTo(cx, top + 32); g.quadraticCurveTo(cx + 2, top + 52, cx + 1, top + 70); g.stroke();
    g.beginPath(); g.arc(cx + 1.5, top + 13, 10, 0, Math.PI * 2); g.fill();
    // near limbs
    limb(g, cx + 1, top + 72, s * .5, 26, s * .5 + Math.max(0, s) * .7, 27, 10.5);
    limb(g, cx, top + 34, -s * .55, 18, -s * .55 - .35, 17, 7.5);
  };
  const sprite = (frame, blurIdx, color) => {
    const key = frame + '|' + blurIdx + '|' + color;
    let c = sprites.get(key);
    if (c) return c;
    const W = SW + PAD * 2, H = SH + PAD * 2;
    const base = document.createElement('canvas'); base.width = W; base.height = H;
    drawFigure(base.getContext('2d'), frame, color);
    c = document.createElement('canvas'); c.width = W; c.height = H;
    const k = BLUR[blurIdx];
    if (k === 1) c.getContext('2d').drawImage(base, 0, 0);
    else {
      // cross-browser blur: shrink then enlarge with smoothing, twice
      const t = document.createElement('canvas');
      t.width = Math.max(2, Math.round(W / k)); t.height = Math.max(2, Math.round(H / k));
      const tg = t.getContext('2d'); tg.imageSmoothingQuality = 'high';
      tg.drawImage(base, 0, 0, t.width, t.height);
      const cg = c.getContext('2d'); cg.imageSmoothingQuality = 'high';
      cg.drawImage(t, 0, 0, W, H);
      const u = document.createElement('canvas'); u.width = W; u.height = H;
      u.getContext('2d').drawImage(c, 0, 0);
      cg.clearRect(0, 0, W, H); cg.globalAlpha = .5;
      cg.drawImage(u, -1, 0); cg.drawImage(u, 1, 0); cg.drawImage(u, 0, -1); cg.drawImage(u, 0, 1);
    }
    sprites.set(key, c);
    return c;
  };

  /* ---------- Scene ---------- */
  let W = 0, H = 0, dpr = 1, top = 0, bottom = 0, figH = 80;
  let walkers = [];
  let tags = [], hoverTag = null, cycleAt = 0;
  const phone = () => W < 760;

  const depthOf = w => (w.y - top) / Math.max(bottom - top, 1);          // 0 far .. 1 near
  const blurOf = w => { const d = Math.abs(depthOf(w) - .55); return d < .13 ? 0 : d < .24 ? 1 : d < .36 ? 2 : 3; };
  const scaleOf = w => .5 + .7 * depthOf(w);
  const box = w => {
    const s = scaleOf(w), fh = figH * s, fw = fh * (SW / SH) * .62;
    return { x: w.x - fw / 2, y: w.y - fh, w: fw, h: fh, s };
  };

  const spawn = (x) => {
    const y = top + rand() * (bottom - top);
    return { x: x ?? rand() * W, y, dir: rand() < .5 ? -1 : 1, v: 16 + rand() * 18, phase: rand() * FRAMES, tone: .28 + rand() * .42, slow: 1, id: Math.random() };
  };

  const layout = () => {
    const r = canvas.getBoundingClientRect();
    const oldW = W || r.width;
    W = r.width; H = r.height;
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const copyTop = copy ? copy.getBoundingClientRect().top - r.top : H * .7;
    top = H * (phone() ? .16 : .14) + 40;
    bottom = Math.max(top + 120, copyTop - (phone() ? 24 : 40));
    figH = clamp((bottom - top) * .3, 54, 118);
    const n = Math.round(clamp(W * (bottom - top) / 15000, 14, 54));
    if (!walkers.length) walkers = Array.from({ length: n }, () => spawn());
    else {
      walkers.forEach(w => { w.x *= W / oldW; w.y = clamp(w.y, top, bottom); });
      while (walkers.length < n) walkers.push(spawn());
      walkers.length = n;
      tags = []; cycleAt = 0;
    }
  };

  /* ---------- Tagging ---------- */
  const usedPersonas = () => new Set([...tags, hoverTag].filter(Boolean).map(t => t.persona));
  const choosePersona = () => {
    const used = usedPersonas(), usedP = new Set([...used].map(p => p.p));
    const fresh = PERSONAS.filter(p => !used.has(p) && !usedP.has(p.p));
    return pick(fresh.length ? fresh : PERSONAS.filter(p => !used.has(p)));
  };
  const linkTargets = (w, count) => {
    const others = walkers.filter(o => o !== w && Math.abs(o.x - w.x) < W * .38 && Math.abs(o.x - w.x) > 30)
      .sort(() => rand() - .5).slice(0, count);
    return others.map((o, i) => ({ to: o, delay: .25 + i * .18 }));
  };
  const makeTag = (w, now) => ({ w, persona: choosePersona(), born: now, dying: 0, links: linkTargets(w, 2 + Math.floor(rand() * 2)) });

  const retag = now => {
    tags.forEach(t => { if (!t.dying) t.dying = now; });
    const count = phone() ? 2 : 3;
    const pool = walkers.filter(w => blurOf(w) <= 1 && w.x > W * .14 && w.x < W * .86 && w !== (hoverTag && hoverTag.w))
      .sort(() => rand() - .5);
    const chosen = [];
    for (const w of pool) {
      if (chosen.every(c => Math.abs(c.x - w.x) > W * .16)) chosen.push(w);
      if (chosen.length === count) break;
    }
    const fresh = [];
    chosen.forEach(w => { const t = makeTag(w, now + 450); tags.push(t); fresh.push(t); });
    // connect the new tagged people to each other too
    fresh.forEach((t, i) => { const nx = fresh[i + 1]; if (nx) t.links.push({ to: nx.w, delay: .6 }); });
  };

  /* ---------- Drawing ---------- */
  const font = '500 11px Chillax, Inter, system-ui, sans-serif';
  const drawTag = (t, a) => {
    const c = PROJECTS[t.persona.p], b = box(t.w);
    const x = Math.round(b.x - 5) + .5, y = Math.round(b.y - 5) + .5, w = Math.round(b.w + 10), h = Math.round(b.h + 10);
    ctx.globalAlpha = a;
    ctx.strokeStyle = c.stroke; ctx.lineWidth = 1; ctx.strokeRect(x, y, w, h);
    ctx.font = font; ctx.textBaseline = 'middle';
    const nameW = Math.ceil(ctx.measureText(t.persona.name).width) + 10;
    ctx.fillStyle = c.fill; ctx.fillRect(x - .5, y - 17.5, nameW, 17);
    ctx.fillStyle = c.text; ctx.fillText(t.persona.name, x + 4.5, y - 8.5);
    ctx.fillStyle = c.ink; ctx.fillText(t.persona.role + ' · ' + c.label, x - .5, y + h + 10);
    ctx.globalAlpha = 1;
  };
  const drawLinks = (t, a, age) => {
    const c = PROJECTS[t.persona.p], b = box(t.w);
    const fx = t.w.x, fy = b.y + b.h * .45;
    ctx.strokeStyle = c.stroke; ctx.lineWidth = 1;
    t.links.forEach(l => {
      const p = ease((age - l.delay) / .9);
      if (p <= 0) return;
      const ob = box(l.to), tx = l.to.x, ty = ob.y + ob.h * .45;
      ctx.globalAlpha = .32 * a;
      ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + (tx - fx) * p, fy + (ty - fy) * p); ctx.stroke();
    });
    ctx.globalAlpha = 1;
  };

  const tagAlpha = (t, now) => {
    const born = clamp((now - t.born) / 500, 0, 1);
    const die = t.dying ? 1 - clamp((now - t.dying) / 450, 0, 1) : 1;
    return ease(born) * die;
  };

  const render = now => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const tagged = new Map([...tags, hoverTag].filter(Boolean).map(t => [t.w, t]));
    const order = walkers.slice().sort((a, b) => a.y - b.y);
    for (const w of order) {
      const t = tagged.get(w), b = box(w), bi = blurOf(w);
      const a = t ? tagAlpha(t, now) : 0;
      const frame = Math.floor(w.phase) % FRAMES;
      const sw = (SW + PAD * 2) / SH * b.h, sh = (SH + PAD * 2) / SH * b.h;
      const sx = -sw / 2, sy = -b.h - PAD / SH * b.h;
      ctx.save(); ctx.translate(w.x, w.y); if (w.dir < 0) ctx.scale(-1, 1);
      const fade = bi === 3 ? .55 : 1;
      ctx.globalAlpha = w.tone * fade * (1 - a);
      ctx.drawImage(sprite(frame, bi, GREY), sx, sy, sw, sh);
      if (a > 0) { ctx.globalAlpha = a; ctx.drawImage(sprite(frame, Math.min(bi, 1), PROJECTS[t.persona.p].stroke), sx, sy, sw, sh); }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    tagged.forEach(t => { const a = tagAlpha(t, now); if (a > 0) drawLinks(t, a, (now - t.born) / 1000); });
    tagged.forEach(t => { const a = tagAlpha(t, now); if (a > 0) drawTag(t, a); });
  };

  /* ---------- Loop ---------- */
  let last = 0, raf = 0, visible = true;
  const step = now => {
    raf = 0;
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    walkers.forEach(w => {
      const s = scaleOf(w);
      const target = hoverTag && hoverTag.w === w ? .2 : 1;
      w.slow += (target - w.slow) * .08;
      w.x += w.dir * w.v * s * w.slow * dt;
      w.phase = (w.phase + w.v * s * w.slow * dt * .28 + FRAMES) % FRAMES;
      if (w.x < -60 || w.x > W + 60) {
        if (![...tags, hoverTag].some(t => t && t.w === w)) { Object.assign(w, spawn(w.dir > 0 ? -50 : W + 50), { dir: w.dir }); }
      }
    });
    if (now >= cycleAt) { retag(now); cycleAt = now + 4600; }
    tags = tags.filter(t => !t.dying || now - t.dying < 500);
    if (hoverTag && hoverTag.dying && now - hoverTag.dying > 500) hoverTag = null;
    render(now);
    if (visible && !document.hidden) raf = requestAnimationFrame(step);
  };
  const start = () => { if (!raf && !reduced) { last = 0; raf = requestAnimationFrame(step); } };

  const still = () => {
    // reduced motion: one composed frame with tags fully shown
    const now = performance.now();
    tags = []; retag(now - 5000);
    tags.forEach(t => { t.born = now - 5000; t.links.forEach(l => { l.delay = 0; }); });
    render(now);
  };

  /* ---------- Hover: tag the person under the cursor ---------- */
  if (finePointer && hero) {
    hero.addEventListener('pointermove', e => {
      const r = canvas.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      let best = null, bd = 36;
      for (const w of walkers) {
        const b = box(w);
        const d = Math.hypot(px - w.x, py - (b.y + b.h / 2)) - b.h * .35;
        if (d < bd && !tags.some(t => t.w === w && !t.dying)) { bd = d; best = w; }
      }
      if (hoverTag && hoverTag.w === best) return;
      const now = performance.now();
      if (hoverTag && !hoverTag.dying) hoverTag.dying = now;
      if (best) {
        hoverTag = makeTag(best, now);
        if (reduced) { hoverTag.born = now - 5000; hoverTag.links.forEach(l => { l.delay = 0; }); render(now); }
      } else if (reduced) { hoverTag = null; render(now); }
    });
    hero.addEventListener('pointerleave', () => { if (hoverTag) hoverTag.dying = performance.now(); if (reduced) { hoverTag = null; render(performance.now()); } });
  }

  /* ---------- Boot ---------- */
  layout();
  const ro = new ResizeObserver(() => { layout(); if (reduced) still(); });
  ro.observe(canvas);
  if (reduced) still(); else start();
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) start(); }).observe(canvas);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (reduced) still(); });
})();
