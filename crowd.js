/* Hero crowd: people walking past each other; a few get highlighted with the
   product that connects them. Canvas 2D, no dependencies.
   Figures are drawn procedurally from a gait model (side / front / back views),
   given a dot-screen texture, and cached as sprites at a few blur levels. */
(() => {
  const canvas = document.querySelector('[data-crowd]');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  const rootEl = document.documentElement;
  const hero = canvas.closest('.hero');
  const copy = hero && hero.querySelector('.hero__copy');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Content ---------- */
  const PROJECTS = {
    // neon for people, boxes and lines; label fills and role text stay readable (≥4.5:1)
    pods:   { fill: '#d4103a', text: '#ffffff', ink: '#b00d30', stroke: '#ff2d55', body: ['#ff5a3c', '#ff1f5a', '#e0127a'], label: 'PODS' },
    cirkul: { fill: '#45d8ff', text: '#0d0d0f', ink: '#0b6890', stroke: '#14c8ff', body: ['#6ffcff', '#1fc6ff', '#2b7bff'], label: 'Cirkul' },
    skillz: { fill: '#2f3fe0', text: '#ffffff', ink: '#2a36c2', stroke: '#3d63ff', body: ['#7aa8ff', '#3d6bff', '#2a3dff'], label: 'SKILLZ' },
    elari:  { fill: '#7a2be0', text: '#ffffff', ink: '#6a22c4', stroke: '#b04dff', body: ['#e08bff', '#b04dff', '#7b2cff'], label: 'Elari' },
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
    { name: 'Nadia F.',  role: 'Finance Admin',        p: 'elari' },
    { name: 'Owen B.',   role: 'Policy Maker',         p: 'elari' },
    { name: 'Grace L.',  role: 'Healthcare Worker',    p: 'elari' },
  ];

  /* ---------- Helpers ---------- */
  let seed = 20261130;
  const rand = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const pick = a => a[Math.floor(rand() * a.length)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ease = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const D = Math.PI / 180;
  const bump = (t, c, w) => { let d = Math.abs(t - c); d = Math.min(d, 1 - d); return Math.exp(-(d / w) * (d / w)); };

  /* ---------- Body model (units: body height = 100, feet at y = 100) ---------- */
  // Gait curves over one stride t ∈ [0,1), heel strike at 0.
  const gait = t => ({
    hip: 8 + 21 * Math.cos(2 * Math.PI * t),                 // flexion, deg (forward +)
    knee: 4 + 16 * bump(t, .15, .07) + 58 * bump(t, .72, .1), // flexion, deg
    ankle: -8 * bump(t, .6, .08) + 6 * bump(t, .02, .06),
  });

  // tapered segment with round ends
  const seg = (g, x1, y1, x2, y2, w1, w2) => {
    const a = Math.atan2(y2 - y1, x2 - x1), nx = Math.sin(a), ny = -Math.cos(a);
    g.beginPath();
    g.moveTo(x1 + nx * w1 / 2, y1 + ny * w1 / 2);
    g.lineTo(x2 + nx * w2 / 2, y2 + ny * w2 / 2);
    g.arc(x2, y2, w2 / 2, a - Math.PI / 2, a + Math.PI / 2);
    g.lineTo(x1 - nx * w1 / 2, y1 - ny * w1 / 2);
    g.arc(x1, y1, w1 / 2, a + Math.PI / 2, a + Math.PI * 1.5);
    g.fill();
  };
  const dir = (deg, len) => [Math.sin(deg * D) * len, Math.cos(deg * D) * len];

  // build: 0 slim, 1 regular, 2 broad; outfit: 'pants' | 'coat' | 'skirt'; extra: 'bag' | 'hair' | ''
  const SIDE = (g, t, v) => {
    const k = v.build, sh = [8.5, 10, 11.5][k];
    const bob = 1.3 * Math.cos(4 * Math.PI * t);
    const hipX = 0, hipY = 51 + bob;
    const leg = (ph, far) => {
      const q = gait(ph);
      const [tx, ty] = dir(q.hip, 24);
      const kx = hipX + tx, ky = hipY + ty;
      const [sx, sy] = dir(q.hip - q.knee, 23);
      const ax = kx + sx, ay = ky + sy;
      g.globalAlpha = far ? .78 : 1;
      seg(g, hipX, hipY, kx, ky, [8.5, 9.5, 10.5][k], 6.2);
      seg(g, kx, ky, ax, ay, 6, 4.2);
      const fa = (q.hip - q.knee + 90 - q.ankle) * D;          // foot points forward
      seg(g, ax - 2.2 * Math.sin(fa), ay - 2.2 * Math.cos(fa), ax + 9.5 * Math.sin(fa), ay + 9.5 * Math.cos(fa), 4.4, 3.4);
    };
    const arm = (ph, far) => {
      const sw = -17 * Math.cos(2 * Math.PI * ph);
      const elbow = 18 + 14 * Math.max(0, Math.cos(2 * Math.PI * ph));
      const shX = 1, shY = 20 + bob;
      const [ux, uy] = dir(sw, 17), ex = shX + ux, ey = shY + uy;
      const [fx, fy] = dir(sw + elbow, 15);
      g.globalAlpha = far ? .72 : 1;
      seg(g, shX, shY, ex, ey, v.outfit === 'coat' ? 5.6 : 4.8, 3.8);
      seg(g, ex, ey, ex + fx, ey + fy, 3.7, 3);
    };
    g.fillStyle = v.color;
    leg(t + .5, true); arm(t, true);
    g.globalAlpha = 1;
    // torso
    const lean = 1.5;
    g.beginPath();
    g.moveTo(-2.2 + lean, 14 + bob); g.lineTo(-sh / 2 - .5 + lean, 20 + bob);
    g.quadraticCurveTo(-sh / 2 - 1.2, 34 + bob, -sh / 2 + .6, 47 + bob);
    g.lineTo(-sh / 2 - .2, 55 + bob); g.lineTo(sh / 2 - .5, 55 + bob);
    g.lineTo(sh / 2 - 1.2, 46 + bob); g.quadraticCurveTo(sh / 2 + 1.6 + lean, 30 + bob, sh / 2 - .2 + lean, 20 + bob);
    g.lineTo(2.2 + lean, 14 + bob); g.closePath(); g.fill();
    if (v.outfit === 'coat') { g.beginPath(); g.moveTo(-sh / 2 - .4, 44 + bob); g.lineTo(-sh / 2 - 2, 66 + bob); g.lineTo(sh / 2 + 1.6, 66 + bob); g.lineTo(sh / 2 - .8, 44 + bob); g.fill(); }
    if (v.outfit === 'skirt') { g.beginPath(); g.moveTo(-sh / 2, 47 + bob); g.lineTo(-sh / 2 - 4.5, 72 + bob); g.lineTo(sh / 2 + 4.5, 72 + bob); g.lineTo(sh / 2, 47 + bob); g.fill(); }
    if (v.extra === 'bag') { g.beginPath(); g.roundRect(-sh / 2 - 6.5, 21 + bob, 7, 21, 2.5); g.fill(); }
    // neck + head
    seg(g, .6 + lean, 12 + bob, .9 + lean, 17 + bob, 4.4, 4.6);
    g.beginPath(); g.ellipse(1.2 + lean, 7 + bob, 5, 6.2, 0, 0, Math.PI * 2); g.fill();
    if (v.extra === 'hair') { g.beginPath(); g.ellipse(-3.2 + lean, 12 + bob, 3.2, 6, .25, 0, Math.PI * 2); g.fill(); }
    leg(t, false); arm(t + .5, false);
    g.globalAlpha = 1;
  };

  // walking toward (front) or away (back) from the viewer
  const FRONT = (g, t, v) => {
    const k = v.build, sh = [15, 17, 19.5][k], hp = [12, 13.5, 15][k];
    const bob = 1.4 * Math.cos(4 * Math.PI * t), sway = 1.1 * Math.sin(2 * Math.PI * t);
    g.fillStyle = v.color;
    const leg = (ph, side) => {
      const lift = Math.max(0, Math.sin(2 * Math.PI * ph));        // swing phase
      const x = side * hp * .3 + sway * .4;
      const kneeY = 74 + bob - lift * 4, footY = 100 - lift * 7;
      seg(g, x, 51 + bob, x + side * .4, kneeY, [8.5, 9.5, 10.5][k], 6.4);
      seg(g, x + side * .4, kneeY, x + side * .7, footY - 2, 6, 4.6);
      seg(g, x + side * .7, footY - 1.6, x + side * .9, footY + .6 - lift * 1.5, 5.2, 4.6);
    };
    const arm = (ph, side) => {
      const sw = Math.cos(2 * Math.PI * ph);
      const x = side * (sh / 2 - .8) + sway;
      seg(g, x, 21 + bob, x + side * 1.2, 38 + bob - Math.abs(sw) * 1.2, 4.8, 3.9);
      seg(g, x + side * 1.2, 38 + bob - Math.abs(sw) * 1.2, x + side * 1.4, 51 + bob - Math.max(0, sw) * 3, 3.8, 3.1);
    };
    leg(t, -1); leg(t + .5, 1);
    // torso
    g.beginPath();
    g.moveTo(-sh / 2 + sway, 20 + bob); g.quadraticCurveTo(-sh / 2 + 1 + sway, 34 + bob, -hp / 2 + sway, 46 + bob);
    g.lineTo(-hp / 2 - .5 + sway, 55 + bob); g.lineTo(hp / 2 + .5 + sway, 55 + bob); g.lineTo(hp / 2 + sway, 46 + bob);
    g.quadraticCurveTo(sh / 2 - 1 + sway, 34 + bob, sh / 2 + sway, 20 + bob);
    g.quadraticCurveTo(sway, 15 + bob, -sh / 2 + sway, 20 + bob); g.fill();
    if (v.outfit === 'coat') { g.beginPath(); g.moveTo(-hp / 2 - .6 + sway, 44 + bob); g.lineTo(-hp / 2 - 2.4 + sway, 66 + bob); g.lineTo(hp / 2 + 2.4 + sway, 66 + bob); g.lineTo(hp / 2 + .6 + sway, 44 + bob); g.fill(); }
    if (v.outfit === 'skirt') { g.beginPath(); g.moveTo(-hp / 2 + sway, 47 + bob); g.lineTo(-hp / 2 - 4 + sway, 72 + bob); g.lineTo(hp / 2 + 4 + sway, 72 + bob); g.lineTo(hp / 2 + sway, 47 + bob); g.fill(); }
    if (v.extra === 'bag' && v.view === 'back') { g.beginPath(); g.roundRect(-6 + sway, 22 + bob, 12, 20, 3); g.fill(); }
    arm(t + .5, -1); arm(t, 1);
    seg(g, sway, 12 + bob, sway, 18 + bob, 5, 5.4);
    g.beginPath(); g.ellipse(sway, 7 + bob, 5.4, 6.4, 0, 0, Math.PI * 2); g.fill();
    if (v.extra === 'hair') { g.beginPath(); g.ellipse(sway, 13 + bob, 5.6, 4.6, 0, 0, Math.PI * 2); g.fill(); }
  };

  /* ---------- Sprites ----------
     Each blur level is rendered at its own resolution so the blur is always a
     few real pixels wide (a true box-blur ≈ gaussian on the alpha channel),
     then scaled up smoothly when drawn. No blocky upscaling. */
  const FRAMES = 12;
  const SIGMA = [1.9, 4.1, 7.2, 11.5, 17];  // 15% softer than before               // blur per level, in body units (body = 100)
  const LEVELS = SIGMA.length;
  const RESL = SIGMA.map(s => Math.min(1.25, 3.2 / s)); // sprite px per body unit, per level
  const geom = SIGMA.map((s, i) => {
    const r = RESL[i], m = Math.ceil(s * 3);         // margin so the blur fades to nothing
    const w = Math.ceil((84 + m * 2) * r), h = Math.ceil((112 + m * 2) * r);
    return { r, w, h, ox: w / 2, oy: Math.round((106 + m) * r) };   // origin = feet
  });
  const sprites = new Map();
  // passers-by are ink on paper; in dark mode they turn to paper on ink (sprites rebuild on the switch)
  const isDark = () => document.documentElement.dataset.theme === 'dark';
  let GREY = isDark() ? '#c4c1ba' : '#1d1d21';
  addEventListener('themechange', () => { GREY = isDark() ? '#c4c1ba' : '#1d1d21'; sprites.clear(); });

  // three box passes over alpha ≈ a gaussian blur; radius in sprite px
  const blurAlpha = (img, rad) => {
    const { width: w, height: h, data: d } = img;
    const a = new Float32Array(w * h), t = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) a[i] = d[i * 4 + 3];
    const pass = (src, dst, len, n, stride, step) => {
      const div = 1 / (rad * 2 + 1);
      for (let line = 0; line < n; line++) {
        const o = line * stride;
        let acc = 0;
        for (let k = -rad; k <= rad; k++) acc += src[o + clamp(k, 0, len - 1) * step];
        for (let i = 0; i < len; i++) {
          dst[o + i * step] = acc * div;
          acc += src[o + Math.min(i + rad + 1, len - 1) * step] - src[o + Math.max(i - rad, 0) * step];
        }
      }
    };
    for (let p = 0; p < 3; p++) { pass(a, t, w, h, w, 1); pass(t, a, h, w, 1, w); }
    for (let i = 0; i < w * h; i++) d[i * 4 + 3] = a[i];
  };

  // native canvas blur is far faster than blurring pixels in JS; keep the JS path as a fallback
  const nativeBlur = (() => { try { const t = document.createElement('canvas').getContext('2d'); t.filter = 'blur(2px)'; return t.filter === 'blur(2px)'; } catch (e) { return false; } })();
  const masks = new Map();
  let budget = Infinity;                                    // new sprites allowed this frame (set per render)
  const frameFor = (frame, lvl) => lvl >= 3 ? frame - (frame % 2) : frame;   // very soft figures don't need every pose

  // blurred silhouette (black alpha mask) for one pose at one blur level
  const mask = (v, frame, lvl) => {
    const key = v.id + '|' + frame + '|' + lvl;
    let c = masks.get(key);
    if (c) return c;
    const G = geom[lvl];
    const shape = document.createElement('canvas'); shape.width = G.w; shape.height = G.h;
    const sg = shape.getContext('2d');
    sg.translate(G.ox, G.oy - 100 * G.r); sg.scale(G.r * 1.22, G.r);   // a little stockier
    (v.view === 'side' ? SIDE : FRONT)(sg, frame / FRAMES, { ...v, color: '#000' });
    const rad = Math.max(1, Math.round(SIGMA[lvl] * G.r / 1.15));
    if (nativeBlur) {
      c = document.createElement('canvas'); c.width = G.w; c.height = G.h;
      const g = c.getContext('2d');
      g.filter = `blur(${(rad * 1.05).toFixed(2)}px)`;
      g.drawImage(shape, 0, 0);
    } else {
      const g = shape.getContext('2d', { willReadFrequently: true });
      const img = g.getImageData(0, 0, G.w, G.h);
      blurAlpha(img, rad);
      g.putImageData(img, 0, 0);
      c = shape;
    }
    masks.set(key, c);
    return c;
  };

  // coloured sprite = cached mask + one fill (cheap); colour key 'grey' or a project
  const build = (v, frame, lvl, colorKey) => {
    const m = mask(v, frame, lvl), G = geom[lvl];
    const c = document.createElement('canvas'); c.width = G.w; c.height = G.h;
    const g = c.getContext('2d');
    g.drawImage(m, 0, 0);
    g.globalCompositeOperation = 'source-in';
    if (colorKey === 'grey') g.fillStyle = GREY;
    else {
      const stops = PROJECTS[colorKey].body, gr = g.createLinearGradient(0, G.oy - 100 * G.r, 0, G.oy);
      stops.forEach((col, i) => gr.addColorStop(i / (stops.length - 1), col)); g.fillStyle = gr;
    }
    g.fillRect(0, 0, G.w, G.h);
    return c;
  };

  const sprite = (v, frame, lvl, colorKey) => {
    frame = frameFor(frame, lvl);
    const key = v.id + '|' + frame + '|' + lvl + '|' + colorKey;
    let c = sprites.get(key);
    if (c) return c;
    if (budget <= 0) {                                       // out of budget: reuse the nearest pose that's ready
      for (let d = 1; d < FRAMES; d++) {
        for (const f of [(frame + d) % FRAMES, (frame - d + FRAMES) % FRAMES]) {
          const near = sprites.get(v.id + '|' + frameFor(f, lvl) + '|' + lvl + '|' + colorKey);
          if (near) return near;
        }
      }
      return null;                                           // nothing ready yet: skip this figure for one frame
    }
    budget--;
    c = build(v, frame, lvl, colorKey);
    sprites.set(key, c);
    return c;
  };

  // pre-build the grey sprites the crowd will need while the browser is idle
  const idle = window.requestIdleCallback || (fn => setTimeout(() => fn({ timeRemaining: () => 8 }), 40));
  const warm = queue => {
    idle(deadline => {
      while (queue.length && deadline.timeRemaining() > 4) {
        const [v, f, l] = queue.shift(), key = v.id + '|' + f + '|' + l + '|grey';
        if (!sprites.has(key)) sprites.set(key, build(v, f, l, 'grey'));
      }
      if (queue.length) warm(queue);
    });
  };

  const VARIANTS = [];
  ['side', 'front', 'back'].forEach(view => [0, 2].forEach(build => [['pants', ''], ['coat', 'bag'], ['skirt', 'hair']].forEach(([outfit, extra]) => {
    VARIANTS.push({ id: VARIANTS.length, view, build, outfit, extra });
  })));
  const variantFor = view => pick(VARIANTS.filter(v => v.view === view));

  /* ---------- Scene ---------- */
  let W = 0, H = 0, dpr = 1, top = 0, bottom = 0, figH = 60;
  let walkers = [];
  let tags = [], hoverTag = null, cycleAt = 0;
  const phone = () => W < 760;

  const depthOf = w => clamp((w.y - top) / Math.max(bottom - top, 1), 0, 1);   // 0 far .. 1 near
  // radial focus: sharpest around the middle of the scene, softer toward every edge (continuous 0..LEVELS-1)
  const blurOf = w => {
    const cx = W * .5, cy = top + (bottom - top) * .42;
    const d = Math.hypot((w.x - cx) / (W * .5), (w.y - cy) / ((bottom - top) * .62));
    return clamp((d - .36) / .74, 0, 1) * (LEVELS - 1);
  };
  const scaleOf = w => .62 + .62 * depthOf(w);
  const box = w => {
    const s = scaleOf(w), fh = figH * s, fw = fh * (w.v.view === 'side' ? .34 : .3);
    return { x: w.x - fw / 2, y: w.y - fh, w: fw, h: fh, s };
  };

  const spawn = (x, y) => {
    const r = rand(), view = r < .42 ? 'side' : r < .72 ? 'front' : 'back';
    const v = variantFor(view);
    const w = {
      v, x: x ?? rand() * W, y: y ?? top + rand() * (bottom - top),
      dx: view === 'side' ? (rand() < .5 ? -1 : 1) : (rand() - .5) * .25,
      dy: view === 'front' ? 1 : view === 'back' ? -1 : 0,
      speed: 13 + rand() * 13, phase: rand() * FRAMES, tone: .45 + rand() * .45, slow: 1,
    };
    if (view === 'side' && w.dx < 0) w.flip = true;
    return w;
  };

  const layout = () => {
    const r = canvas.getBoundingClientRect();
    const oldW = W || r.width, oldTop = top, oldBottom = bottom;
    W = r.width; H = r.height;
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const copyTop = copy ? copy.getBoundingClientRect().top - r.top : H * .7;
    top = H * (phone() ? .14 : .12) + 50;
    bottom = Math.max(top + 120, copyTop - (phone() ? 24 : 36));
    figH = clamp((bottom - top) * .17, 40, 72);
    const n = Math.round(clamp(W * (bottom - top) / (phone() ? 5200 : 9000), 26, 80));
    if (!walkers.length) walkers = Array.from({ length: n }, () => spawn());
    else {
      walkers.forEach(w => { w.x *= W / oldW; w.y = top + (w.y - oldTop) / Math.max(oldBottom - oldTop, 1) * (bottom - top); });
      while (walkers.length < n) walkers.push(spawn());
      walkers.length = n;
      tags = []; cycleAt = 0;
    }
  };

  /* ---------- Tagging ---------- */
  const usedPersonas = () => new Set([...tags, hoverTag].filter(t => t && !t.dying).map(t => t.persona));
  const choosePersona = () => {
    const used = usedPersonas(), usedP = new Set([...used].map(p => p.p));
    const fresh = PERSONAS.filter(p => !used.has(p) && !usedP.has(p.p));
    return pick(fresh.length ? fresh : PERSONAS.filter(p => !used.has(p)));
  };
  const linkTargets = (w, count) => walkers
    .filter(o => o !== w && o.x > W * .04 && o.x < W * .96 && Math.abs(o.x - w.x) < W * .36 && Math.hypot(o.x - w.x, o.y - w.y) > 40)
    .sort(() => rand() - .5).slice(0, count)
    .map((o, i) => ({ to: o, delay: .25 + i * .16 }));
  const makeTag = (w, now) => ({ w, persona: choosePersona(), born: now, dying: 0, links: linkTargets(w, 2 + Math.floor(rand() * 3)) });

  const retag = now => {
    tags.forEach(t => { if (!t.dying) t.dying = now; });
    const count = phone() ? 2 : 3;
    const pool = walkers.filter(w => blurOf(w) <= .8 && w.x > W * .14 && w.x < W * .86 && depthOf(w) > .15 && depthOf(w) < .85 && w !== (hoverTag && hoverTag.w))
      .sort(() => rand() - .5);
    const chosen = [];
    for (const w of pool) {
      if (chosen.every(c => Math.abs(c.x - w.x) > W * .16)) chosen.push(w);
      if (chosen.length === count) break;
    }
    const fresh = [];
    chosen.forEach(w => { const t = makeTag(w, now + 450); tags.push(t); fresh.push(t); });
    fresh.forEach((t, i) => { const nx = fresh[i + 1]; if (nx) t.links.push({ to: nx.w, delay: .55 }); });
  };

  /* ---------- Drawing ---------- */
  const font = '500 10.5px Chillax, Inter, system-ui, sans-serif';
  const drawTag = (t, a) => {
    const c = PROJECTS[t.persona.p], b = box(t.w);
    const x = Math.round(b.x - 4) + .5, y = Math.round(b.y - 4) + .5, w = Math.round(b.w + 8), h = Math.round(b.h + 7);
    ctx.globalAlpha = a;
    ctx.strokeStyle = c.stroke; ctx.lineWidth = 1; ctx.strokeRect(x, y, w, h);
    ctx.font = font; ctx.textBaseline = 'middle';
    const nameW = Math.ceil(ctx.measureText(t.persona.name).width) + 9;
    const role = t.persona.role + ' · ' + c.label;
    const lx = Math.round(clamp(x, 6, W - Math.max(nameW, ctx.measureText(role).width) - 6)) + .5;
    ctx.fillStyle = c.fill; ctx.fillRect(lx - .5, y - 15.5, nameW, 15);
    ctx.fillStyle = c.text; ctx.fillText(t.persona.name, lx + 4, y - 7.5);
    ctx.lineJoin = 'round'; ctx.lineWidth = 3.5; ctx.strokeStyle = isDark() ? 'rgba(13, 13, 15, .9)' : 'rgba(242, 240, 235, .9)';
    ctx.strokeText(role, lx - .5, y + h + 9);
    ctx.fillStyle = isDark() ? c.body[0] : c.ink; ctx.fillText(role, lx - .5, y + h + 9);
    ctx.globalAlpha = 1;
  };
  const drawLinks = (t, a, age) => {
    const c = PROJECTS[t.persona.p], b = box(t.w);
    const fx = t.w.x, fy = b.y + b.h * .42;
    ctx.strokeStyle = c.stroke; ctx.lineWidth = 1;
    t.links.forEach(l => {
      const p = ease((age - l.delay) / .9);
      if (p <= 0) return;
      const ob = box(l.to), tx = l.to.x, ty = ob.y + ob.h * .42;
      ctx.globalAlpha = .5 * a;
      ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + (tx - fx) * p, fy + (ty - fy) * p); ctx.stroke();
    });
    ctx.globalAlpha = 1;
  };
  const tagAlpha = (t, now) => ease(clamp((now - t.born) / 500, 0, 1)) * (t.dying ? 1 - clamp((now - t.dying) / 450, 0, 1) : 1);

  const blit = (w, img, lvl, b, alpha) => {
    if (!img) return;
    const G = geom[lvl], sc = b.h / (100 * G.r);
    const dw = G.w * sc, dh = G.h * sc;
    ctx.globalAlpha = alpha;
    if (w.flip) { ctx.save(); ctx.translate(w.x, 0); ctx.scale(-1, 1); ctx.drawImage(img, -G.ox * sc, w.y - G.oy * sc, dw, dh); ctx.restore(); }
    else ctx.drawImage(img, w.x - G.ox * sc, w.y - G.oy * sc, dw, dh);
  };

  const render = now => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'low';
    budget = still.running ? Infinity : 3;                 // cap new sprite work per animation frame
    const tagged = new Map([...tags, hoverTag].filter(Boolean).map(t => [t.w, t]));
    const order = walkers.slice().sort((a, b) => a.y - b.y);
    for (const w of order) {
      const t = tagged.get(w), b = box(w), bl = blurOf(w);
      const a = t ? tagAlpha(t, now) : 0;
      const frame = Math.floor(w.phase) % FRAMES;
      const fade = w.tone * (1 - .45 * bl / (LEVELS - 1)) * (1 - a);
      if (fade > .01) {
        // cross-fade between the two nearest blur levels so focus changes smoothly
        const l0 = Math.floor(bl), l1 = Math.min(l0 + 1, LEVELS - 1), f = bl - l0;
        if (l0 <= 1) {   // short motion trail on the sharper people only
          const img = sprite(w.v, frame, l0, 'grey'), tx = -w.dx * 2 * b.s, ty = -w.dy * 1.5 * b.s;
          for (let i = 2; i >= 1; i--) blit({ ...w, x: w.x + tx * i, y: w.y + ty * i }, img, l0, b, fade * .14 * (1 - f));
        }
        blit(w, sprite(w.v, frame, l0, 'grey'), l0, b, fade * (1 - f));
        if (f > .02 && l1 !== l0) blit(w, sprite(w.v, frame, l1, 'grey'), l1, b, fade * f);
      }
      if (a > 0) { const lt = Math.min(Math.round(bl), 1); blit(w, sprite(w.v, frame, lt, t.persona.p), lt, b, a); }
    }
    ctx.globalAlpha = 1;
    tagged.forEach(t => { const a = tagAlpha(t, now); if (a > 0) drawLinks(t, a, (now - t.born) / 1000); });
    tagged.forEach(t => { const a = tagAlpha(t, now); if (a > 0) drawTag(t, a); });
  };

  /* ---------- Loop ---------- */
  let last = 0, raf = 0, visible = true;
  const isTagged = w => [...tags, hoverTag].some(t => t && t.w === w);
  const step = now => {
    raf = 0;
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    for (const w of walkers) {
      const s = scaleOf(w);
      w.slow += ((hoverTag && hoverTag.w === w ? .2 : 1) - w.slow) * .08;
      const v = w.speed * s * w.slow * dt;
      w.x += w.dx * v;
      w.y += w.dy * v * .35;                                  // depth moves read slower
      w.phase = (w.phase + v * (w.v.view === 'side' ? .34 : .5) + FRAMES) % FRAMES;
      const out = w.x < -40 || w.x > W + 40 || w.y < top - 10 || w.y > bottom + 10;
      if (out && !isTagged(w)) {
        const n = w.v.view === 'side'
          ? spawn(w.dx > 0 ? -30 : W + 30)
          : spawn(undefined, w.dy > 0 ? top : bottom);
        Object.assign(w, n);
      }
    }
    if (now >= cycleAt) { retag(now); cycleAt = now + 4600; }
    tags = tags.filter(t => !t.dying || now - t.dying < 500);
    if (hoverTag && hoverTag.dying && now - hoverTag.dying > 500) hoverTag = null;
    const veiled = rootEl.classList.contains('is-intro') && !rootEl.classList.contains('intro-crowd');
    if (!veiled) render(now);                    // the globe intro covers the crowd: keep walking, skip drawing
    if (visible && !document.hidden) raf = requestAnimationFrame(step);
  };
  const start = () => { if (!raf && !reduced) { last = 0; raf = requestAnimationFrame(step); } };

  const still = () => {
    const now = performance.now();
    tags = []; retag(now - 5000);
    tags.forEach(t => { t.born = now - 5000; t.links.forEach(l => { l.delay = 0; }); });
    still.running = true; render(now); still.running = false;   // a single frame: draw every figure
  };

  /* ---------- Hover: tag the person under the cursor ---------- */
  if (finePointer && hero) {
    hero.addEventListener('pointermove', e => {
      const r = canvas.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      let best = null, bd = 26;
      for (const w of walkers) {
        const b = box(w);
        const d = Math.hypot(px - w.x, py - (b.y + b.h / 2)) - b.h * .3;
        if (d < bd && blurOf(w) <= 2 && !tags.some(t => t.w === w && !t.dying)) { bd = d; best = w; }
      }
      if (hoverTag && hoverTag.w === best) return;
      const now = performance.now();
      if (hoverTag && !hoverTag.dying) hoverTag.dying = now;
      if (best) {
        hoverTag = makeTag(best, now);
        if (reduced) { hoverTag.born = now - 5000; hoverTag.links.forEach(l => { l.delay = 0; }); still.running = true; render(now); still.running = false; }
      } else if (reduced) { hoverTag = null; still.running = true; render(now); still.running = false; }
    });
    hero.addEventListener('pointerleave', () => { if (hoverTag) hoverTag.dying = performance.now(); if (reduced) { hoverTag = null; render(performance.now()); } });
  }

  /* ---------- Boot ---------- */
  layout();
  new ResizeObserver(() => { layout(); if (reduced) still(); }).observe(canvas);
  if (reduced) still(); else start();
  // warm the cache with every pose/blur the current crowd uses, nearest-to-focus first
  {
    const q = [], seen = new Set();
    walkers.slice().sort((a, b) => blurOf(a) - blurOf(b)).forEach(w => {
      const l = Math.floor(blurOf(w));
      [l, Math.min(l + 1, LEVELS - 1)].forEach(lv => { for (let f = 0; f < FRAMES; f++) { const ff = frameFor(f, lv), k = w.v.id + '|' + ff + '|' + lv; if (!seen.has(k)) { seen.add(k); q.push([w.v, ff, lv]); } } });
    });
    warm(q);
  }
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) start(); }).observe(canvas);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (reduced) still(); });
})();
