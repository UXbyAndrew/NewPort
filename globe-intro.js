/* Globe intro, drawn in code (canvas 2D, no libraries).
   Opens close on the Americas as the hex cells pop in; arcs in the project
   colours draw from cities across the Americas and meet at Tampa Bay; the
   camera dives there and a ripple runs out, opening onto the live crowd. Land comes from
   Natural Earth (public domain), packed as runs per latitude row.
   html.is-intro is set in <head> (skipped for reduced motion). Any scroll,
   tap or key skips it. */
(() => {
  const root = document.documentElement;
  const box = document.querySelector('[data-globe-intro]');
  if (!box) return;
  if (!root.classList.contains('is-intro')) { box.remove(); return; }
  const canvas = box.querySelector('canvas');
  const ctx = canvas && canvas.getContext && canvas.getContext('2d');
  if (!ctx) { root.classList.remove('is-intro'); box.remove(); return; }
  box.classList.add('is-live');                 // stays shown after html.is-intro is removed, until the ripple ends

  const DATA = {"lat0": -56.0, "dlat": 1.0825317547305482, "rows": "161,0,;166,1,50,3;170,0,51,3;174,1,52,2;179,0,53,3;183,1,53,3;187,0,55,4,130,1;191,1,55,5;195,0,58,4;199,1,58,4,192,2;203,0,61,4,196,2;207,1,61,5,200,2;211,0,62,6,191,1,206,2;214,1,64,4,193,2,209,2;218,0,65,7,197,1,215,1;221,1,65,7,218,1;225,0,67,9,202,1,204,1,222,2;228,1,67,11,203,6,225,1;231,0,69,11,206,6,228,1;235,1,70,10,208,8;238,0,72,12,132,2,196,3,209,10;241,1,73,12,133,6,198,6,211,11;244,0,74,13,135,7,201,8,213,13;247,1,74,15,136,8,203,25;249,0,76,14,137,9,204,27;252,1,76,15,138,10,206,28;255,0,78,16,139,12,209,28;257,1,78,16,139,13,210,28;260,0,79,17,141,13,212,29;262,1,80,17,142,14,163,2,214,28;264,0,81,18,143,15,165,2,216,27;266,1,81,21,144,15,165,3,217,27;268,0,82,22,145,16,167,4,220,26,257,1,259,1;270,1,82,23,145,16,168,4,224,23;272,0,83,24,146,17,170,4,228,19;274,1,83,24,146,19,170,5,230,18,272,2;275,0,83,25,147,21,172,4,231,14,246,4;277,1,81,28,148,21,173,4,234,10,247,3;278,0,81,28,149,22,176,2,236,2,240,4,249,3;280,1,81,29,150,22,177,2,241,5,250,2;281,0,81,30,151,22,179,1,243,5,252,1;282,1,80,32,152,21,243,1,252,1,266,1;283,0,81,32,153,21,269,1;284,1,31,1,80,34,152,21,236,1,240,1,258,3,268,1;285,0,80,35,154,20,231,4,236,1,238,1,240,2,243,1,246,1,252,1,254,3,259,1,267,1,269,1;286,1,80,35,153,21,200,1,228,5,247,1,253,7;286,0,79,37,153,21,228,2,250,1,253,8,262,1;287,1,79,36,153,22,226,2,241,1,253,7,264,1;287,0,20,1,79,35,153,23,226,2,235,2,239,1,241,1,251,8,266,1;288,1,80,32,152,24,225,6,232,5,239,1,241,1,246,2,250,2,253,5;288,0,80,29,152,26,225,3,232,6,240,2,243,3,248,1,250,2,253,3;288,1,72,1,80,27,151,27,224,3,231,7,242,1,246,1,249,2,252,1;288,0,80,25,152,27,224,3,232,7,240,1;288,1,81,23,152,28,223,3,231,8,246,1,282,1;288,0,82,22,152,29,221,1,223,2,226,2,233,6;287,1,82,21,150,31,221,2,224,2,234,3;287,0,82,21,137,2,148,34,220,2,224,3,235,3;287,1,82,19,136,8,147,35,219,1,223,2,236,2,243,1;286,0,82,16,134,49,207,2,223,1,236,1,240,1,242,1;285,1,78,1,80,16,132,50,206,1,216,1,221,1,239,4;284,0,76,2,79,2,82,13,132,50,203,1,220,1,225,1,235,1,241,1;284,1,74,2,82,3,86,8,131,51,202,3,219,1,225,1,239,1;283,0,74,2,84,4,129,47,179,3,202,3,223,5,238,3;281,1,73,2,84,1,128,46,199,4,217,2,220,6,238,1;280,0,71,5,127,49,199,4,217,1,219,7,234,1,236,1;279,1,68,7,126,46,173,5,197,5,215,9,233,2;278,0,68,7,127,43,172,8,196,5,215,9,232,1;276,1,62,8,119,1,125,43,171,7,194,7,210,2,213,7,230,2;275,0,60,11,83,1,126,42,170,10,194,8,210,9,230,1;273,1,58,6,66,4,82,3,124,41,168,12,192,9,207,10,219,1;271,0,18,1,57,6,68,2,81,2,124,40,167,13,191,10,206,10,218,2;269,1,17,1,56,6,67,3,76,2,122,40,164,14,187,1,189,10,203,12,216,1;267,0,15,1,56,6,71,2,74,2,121,40,163,15,185,16,202,16;265,1,51,1,54,7,72,1,121,38,161,15,183,35,221,1;263,0,51,1,54,7,121,37,160,11,172,2,181,37,220,1;261,1,49,1,52,8,120,36,157,11,175,1,179,38,218,1;258,0,49,1,51,9,71,1,119,35,156,10,170,45;256,1,47,1,49,10,69,2,118,34,153,10,165,49;253,0,47,12,69,1,115,1,119,42,163,49;251,1,45,1,47,13,61,2,67,2,118,41,161,50;248,0,45,1,47,21,118,19,138,70;245,1,43,1,45,22,116,17,136,4,146,59,211,1;242,0,43,25,115,16,136,1,145,58,209,1;239,1,41,26,115,11,143,56,208,2;236,0,39,30,114,12,140,1,142,55,201,2,205,5;233,1,38,29,117,6,134,1,140,54,198,2,205,3;230,0,37,30,99,1,110,4,121,2,129,1,133,15,150,44,197,1,204,2;226,1,36,30,107,6,122,1,126,2,130,14,147,41,191,3,201,1;223,0,35,31,106,6,117,1,122,1,125,1,128,14,145,41,187,1,190,1,199,1;220,1,34,31,105,5,115,1,119,1,122,3,126,14,142,42,185,4,196,1;216,0,34,32,103,7,116,2,120,6,128,2,133,5,141,45,192,1;212,1,33,31,101,7,111,1,113,1,117,5,130,4,137,46,188,3;209,0,33,31,100,2,104,5,111,2,114,8,128,5,135,48,187,2;205,1,32,34,102,8,111,8,124,5,132,48,183,1;201,0,32,34,100,18,119,2,122,6,131,47,184,1;197,1,31,32,69,1,97,22,120,6,128,46,176,1;193,0,30,32,65,4,95,77;189,1,28,33,64,2,94,74,169,1;185,0,28,31,63,1,94,71,166,1;181,1,26,35,88,3,92,69,162,1;176,0,26,23,50,11,83,2,86,3,91,68,165,1;172,1,5,1,24,23,48,11,81,2,84,2,88,66,161,1;168,0,8,1,24,22,47,11,80,2,83,1,90,1,92,1,94,54,157,2;163,1,8,1,21,22,46,8,79,2,85,1,87,1,91,52,152,3;159,0,9,1,20,1,22,19,46,7,77,2,84,1,86,1,89,52,149,3;154,1,11,1,19,18,44,7,75,1,82,2,86,51,144,3;149,0,9,3,18,18,42,7,77,2,80,2,85,49,141,1;145,1,5,7,16,18,41,3,46,1,75,5,84,51,137,1,139,1;140,0,6,28,40,4,52,2,72,5,79,52,134,4;135,1,5,28,37,3,49,3,69,5,75,58;130,0,6,27,40,2,48,3,68,4,73,57;126,1,7,25,33,1,37,3,45,4,55,2,67,3,71,54;121,0,1,1,3,62,68,2,73,1;116,1,3,60,69,1,71,1;111,0,2,59,69,2,78,1;106,1,1,57,64,5,70,1;101,0,5,7,14,3,18,4,23,3,27,5,37,7,56,4,68,1,70,1,72,26,99,2;95,1,5,2,16,4,22,1,24,5,33,9,53,2,62,1,65,4,70,20;90,0,14,1,16,2,23,4,32,8,58,1,63,1,65,13,80,3;85,1,13,12,29,7,55,1,59,1,62,11;80,0,13,2,18,2,28,8,60,5;75,1,14,1,17,4,26,7,49,1,55,6,66,1,68,1;69,0,11,1,15,1,17,1,23,8,47,1,53,4,61,1;64,1,16,2,19,10,50,1;59,0,13,1,16,11,33,1,46,2;53,1,12,3,17,7,28,1,40,2;48,0,12,3,16,6,27,1;43,1,11,9;37,0,11,2,14,3"};
  /* ---------- Cells: one geodesic hex grid over the whole sphere ----------
     A subdivided icosahedron; each vertex is a cell, its corners are the centres of
     the triangles around it (a Goldberg polyhedron). Every cell is the same size and
     the grid wraps the sphere evenly, so cells line up right to the globe's edge.
     12 cells are pentagons; the grid is turned so they sit in open ocean. */
  const RAD = Math.PI / 180;
  const LAND = DATA.rows.split(';').map(row => {
    const v = row.split(',').map(Number), n = v[0], land = new Uint8Array(n);
    for (let k = 2; k < v.length; k += 2) land.fill(1, v[k], v[k] + v[k + 1]);
    return { n, off: v[1] / 2, land };
  });
  const landAt = (la, lo) => {
    const row = LAND[Math.round((la - DATA.lat0) / DATA.dlat)];
    if (!row) return 0;
    const j = Math.round((lo + 180) * row.n / 360 - row.off);
    return row.land[((j % row.n) + row.n) % row.n];
  };
  const FREQ = 60;                                          // edge subdivisions: ~1.1° between cell centres
  const ico = (() => {
    const L = -50 * RAD;                                        // L turns the pentagons off the Americas
    const v = [], la = Math.atan(.5);
    v.push([0, 0, 1]);
    for (let k = 0; k < 5; k++) { const a = L + k * 72 * RAD; v.push([Math.cos(la) * Math.cos(a), Math.cos(la) * Math.sin(a), Math.sin(la)]); }
    for (let k = 0; k < 5; k++) { const a = L + (36 + k * 72) * RAD; v.push([Math.cos(la) * Math.cos(a), Math.cos(la) * Math.sin(a), -Math.sin(la)]); }
    v.push([0, 0, -1]);
    const f = [];
    for (let k = 0; k < 5; k++) {
      const a = 1 + k, b = 1 + (k + 1) % 5, c = 6 + k, d = 6 + (k + 1) % 5;
      f.push([0, a, b], [a, c, b], [b, c, d], [11, d, c]);
    }
    return { v, f };
  })();
  const norm = a => { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; };
  const verts = [], key = new Map(), tris = [];
  const vid = a => {
    const k = (Math.round(a[0] * 1e4) * 20001 + Math.round(a[1] * 1e4)) * 20001 + Math.round(a[2] * 1e4);
    let i = key.get(k);
    if (i === undefined) { i = verts.length; key.set(k, i); verts.push(a); }
    return i;
  };
  ico.f.forEach(([ia, ib, ic]) => {
    const A = ico.v[ia], B = ico.v[ib], C = ico.v[ic];
    const at = (i, j) => vid(norm([0, 1, 2].map(c => A[c] + (B[c] - A[c]) * i / FREQ + (C[c] - A[c]) * j / FREQ)));
    for (let i = 0; i < FREQ; i++) for (let j = 0; j < FREQ - i; j++) {
      tris.push([at(i, j), at(i + 1, j), at(i, j + 1)]);
      if (j < FREQ - i - 1) tris.push([at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]);
    }
  });
  const around = verts.map(() => []);
  tris.forEach(t => {
    const c = norm([0, 1, 2].map(k => verts[t[0]][k] + verts[t[1]][k] + verts[t[2]][k]));
    t.forEach(i => around[i].push(c));
  });
  const N = verts.length;
  const CV = new Float32Array(N * 3), CN = new Uint8Array(N), CK = new Float32Array(N * 18), isLand = new Uint8Array(N);
  for (let i = 0; i < N; i++) {
    const c = verts[i];
    CV.set(c, i * 3);
    isLand[i] = landAt(Math.asin(c[2]) / RAD, Math.atan2(c[1], c[0]) / RAD);
    // order the corners around the centre
    const e1 = norm(Math.abs(c[2]) < .9 ? [-c[1], c[0], 0] : [0, -c[2], c[1]]);
    const e2 = [c[1] * e1[2] - c[2] * e1[1], c[2] * e1[0] - c[0] * e1[2], c[0] * e1[1] - c[1] * e1[0]];
    const cs = around[i].map(q => ({ q, a: Math.atan2(q[0] * e2[0] + q[1] * e2[1] + q[2] * e2[2], q[0] * e1[0] + q[1] * e1[1] + q[2] * e1[2]) }))
      .sort((m, n) => m.a - n.a);
    CN[i] = cs.length;
    cs.forEach((m, k) => CK.set(m.q, i * 18 + k * 3));
  }
  const SPACING = Math.atan(2) / FREQ;                 // centre-to-centre, in radians of arc

  /* ---------- Look ---------- */
  // the look: filled geodesic cells on a light wash, ocean cells as a faint grid, thin globe edge, fine arcs
  const LOOK = { size: .84, alpha: .9, sea: .85, seaSize: .9, ocean: ['#eef9f6', '#ebf4f9', '#e4ecfb'], oceanA: 1,
                 glow: 0, rim: 0, edge: .7, arc: .5, pin: .8, stops: [[52, 196, 172], [64, 164, 214], [104, 124, 226]] };
  const STOPS = LOOK.stops;  // teal → sky → periwinkle, top to bottom
  const BUCKETS = 16;
  const mix = (a, b, t) => a.map((v, k) => Math.round(v + (b[k] - v) * t));
  const colorAt = t => t < .5 ? mix(STOPS[0], STOPS[1], t * 2) : mix(STOPS[1], STOPS[2], (t - .5) * 2);
  const FILLS = Array.from({ length: BUCKETS }, (_, b) => `rgb(${colorAt(b / (BUCKETS - 1)).join(',')})`);
  const qx = Array.from({ length: BUCKETS + 1 }, () => []);   // last list is the ocean cells

  // pins in the project colours, all connected to Tampa Bay, where the dive lands
  const HOME = { lat: 27.95, lon: -82.46 };
  const PINS = [
    { lat: 47.61, lon: -122.33, c: '#3d63ff' }, { lat: 37.77, lon: -122.42, c: '#b04dff' },
    { lat: 39.74, lon: -104.99, c: '#14c8ff' }, { lat: 41.88, lon: -87.63, c: '#ff2d55' },
    { lat: 30.27, lon: -97.74, c: '#3d63ff' },  { lat: 40.71, lon: -74.01, c: '#b04dff' },
    { lat: 33.75, lon: -84.39, c: '#14c8ff' },  { lat: 19.43, lon: -99.13, c: '#ff2d55' },
    { lat: -23.55, lon: -46.63, c: '#14c8ff' }, { lat: 4.71, lon: -74.07, c: '#b04dff' },
  ].map((p, i) => ({ ...p, i }));
  const HOME_C = '#14c8ff';
  const toVec = p => [Math.cos(p.lat * RAD) * Math.cos(p.lon * RAD), Math.cos(p.lat * RAD) * Math.sin(p.lon * RAD), Math.sin(p.lat * RAD)];
  const fromVec = v => ({ lat: Math.asin(v[2]) / RAD, lon: Math.atan2(v[1], v[0]) / RAD });
  const slerp = (a, b, s) => {
    const d = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])), sd = Math.sin(d) || 1;
    const ka = Math.sin((1 - s) * d) / sd, kb = Math.sin(s * d) / sd;
    return { v: [a[0] * ka + b[0] * kb, a[1] * ka + b[1] * kb, a[2] * ka + b[2] * kb], d };
  };
  const HOMEV = toVec(HOME);

  /* ---------- Timeline (seconds) ---------- */
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const inOut = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const out = p => 1 - Math.pow(1 - p, 3);
  const back = p => 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2);   // eases out with a small overshoot
  const START = { lat: 14, lon: -66 };           // opens close on the Americas
  const T = { drift: [0, 2.4], arcs: [.55, 1.95], dive: [1.8, 2.8], ripple: [2.4, 3.9] };
  const REVEAL = T.ripple[0] + .1, END = T.ripple[1];

  let w = 0, h = 0, dpr = 1;
  const size = () => {
    const r = box.getBoundingClientRect();
    w = r.width; h = r.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2.2e6 / Math.max(1, w * h)));   // cap the backing store near 2.2 MP
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  };
  size();
  addEventListener('resize', size);

  const draw = t => {
    const drift = inOut(seg(t, ...T.drift));
    const dive = seg(t, ...T.dive);
    const lon0 = (START.lon + (HOME.lon - START.lon) * drift) * RAD;
    const lat0 = (START.lat + (HOME.lat - START.lat) * drift) * RAD;
    const zoom = 2.4 * (1 + .25 * drift) * Math.exp(Math.log(3.6) * dive * dive);
    const R = Math.min(w * .4, h * .39) * zoom;
    const cx = w / 2, cy = h / 2, maxD = Math.hypot(w, h) / 2;
    const s0 = Math.sin(lat0), c0 = Math.cos(lat0);
    const project = (sp, cp, lm, lift = 1) => {
      const dl = lm - lon0, cl = Math.cos(dl);
      return { z: s0 * sp + c0 * cp * cl, x: cx + R * lift * cp * Math.sin(dl), y: cy - R * lift * (c0 * sp - s0 * cp * cl) };
    };

    const rp = seg(t, ...T.ripple);
    const front = (maxD + 220) * (.55 * rp + .45 * out(rp));
    const AMP = Math.min(w, h) * .04 * (1 - rp * .5), WAVE = 64, BAND = 170;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // ocean
    ctx.globalAlpha = out(seg(t, 0, .6));
    const top = cy - R, bot = cy + R;
    const ocean = ctx.createLinearGradient(0, Math.max(top, -h), 0, Math.min(bot, 2 * h));
    ocean.addColorStop(0, LOOK.ocean[0]); ocean.addColorStop(.55, LOOK.ocean[1]); ocean.addColorStop(1, LOOK.ocean[2]);
    const appearA = ctx.globalAlpha;
    if (LOOK.glow && R < 2 * Math.max(w, h)) {
      const g = ctx.createRadialGradient(cx, cy, R * .96, cx, cy, R * 1.12);
      g.addColorStop(0, `rgba(110, 200, 215, ${LOOK.glow})`); g.addColorStop(1, 'rgba(110, 200, 215, 0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.12, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = ocean; ctx.globalAlpha = appearA * LOOK.oceanA;
    if (R > 3 * Math.max(w, h)) ctx.fillRect(0, 0, w, h);
    else { ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill(); }
    if (LOOK.edge && R < 3 * Math.max(w, h)) {
      ctx.globalAlpha = appearA * LOOK.edge; ctx.strokeStyle = 'rgba(90, 170, 210, .55)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = appearA * LOOK.rim;
    if (LOOK.rim && R < 4 * Math.max(w, h)) {
      const rim = ctx.createRadialGradient(cx - R * .25, cy - R * .3, R * .1, cx, cy, R);
      rim.addColorStop(0, 'rgba(255,255,255,.35)'); rim.addColorStop(.75, 'rgba(255,255,255,0)'); rim.addColorStop(1, 'rgba(120,170,230,.18)');
      ctx.fillStyle = rim; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    }

    // cells: staggered pop-in from the centre, pushed by the ripple, dissolving behind it.
    // Each cell is its real polygon on the sphere, shrunk a little toward its centre for the gutter.
    const span0 = Math.max(top, 0), span1 = Math.min(bot, h), spanH = Math.max(1, span1 - span0);
    const base = SPACING * R * .5 * .94;
    const cL = Math.cos(lon0), sL = Math.sin(lon0);
    const px = (x, y, z) => { const xr = x * cL + y * sL; return [cx + R * (y * cL - x * sL), cy - R * (c0 * z - s0 * xr), s0 * z + c0 * xr]; };
    const cut = base * 3;
    for (let i = 0; i < N; i++) {
      const o = i * 3, [x0, y0, pz] = px(CV[o], CV[o + 1], CV[o + 2]);
      if (pz <= .02) continue;
      if (x0 < -cut || x0 > w + cut || y0 < -cut || y0 > h + cut) continue;
      const land = isLand[i];
      let x = x0, y = y0;
      const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1, k = d / maxD;
      const pop = seg(t, .3 * k, .45 + .3 * k);
      if (pop <= 0) continue;
      let s = back(pop) * (land ? LOOK.size : LOOK.seaSize);
      if (rp > 0) {
        const u = d - front, env = Math.exp(-(u * u) / (BAND * BAND));
        const push = AMP * env * Math.sin(u / WAVE * Math.PI);
        x += dx / d * push; y += dy / d * push;
        s *= (1 + .4 * env * Math.cos(u / WAVE * Math.PI)) * clamp(u / 120 + 1, 0, 1);
        if (s <= .02) continue;
      }
      const q = qx[land ? clamp(Math.round((y - span0) / spanH * (BUCKETS - 1)), 0, BUCKETS - 1) : BUCKETS];
      q.push(x, y, CN[i]);
      for (let c = 0, b = i * 18; c < CN[i]; c++, b += 3) {
        const p = px(CK[b], CK[b + 1], CK[b + 2]);
        q.push(x + (p[0] - x0) * s, y + (p[1] - y0) * s);
      }
    }
    // fill in small batches: one huge multi-polygon path rasterises far slower than many short ones
    const poly = (q, op) => {
      ctx.beginPath();
      for (let k = 0, m = 0; k < q.length; m++) {
        if (m && m % 32 === 0) { ctx[op](); ctx.beginPath(); }
        const n = q[k + 2]; k += 3;
        ctx.moveTo(q[k], q[k + 1]);
        for (let c = 1; c < n; c++) ctx.lineTo(q[k + c * 2], q[k + c * 2 + 1]);
        ctx.closePath(); k += n * 2;
      }
      ctx[op]();
    };
    const sea = qx[BUCKETS];
    if (sea.length && LOOK.sea) {
      // pale tiles over the ocean wash: the gutters between them read as the hairline grid (fills cost far less than strokes)
      ctx.globalAlpha = LOOK.sea; ctx.fillStyle = '#fff';
      poly(sea, 'fill');
    }
    sea.length = 0;
    // one batched path per colour
    ctx.globalAlpha = LOOK.alpha;
    for (let b = 0; b < BUCKETS; b++) {
      const q = qx[b];
      if (!q.length) continue;
      ctx.fillStyle = FILLS[b]; poly(q, 'fill');
    }
    ctx.globalAlpha = 1;
    for (let b = 0; b < BUCKETS; b++) qx[b].length = 0;

    // arcs from each city to Tampa Bay, then the pins themselves
    const fade = 1 - seg(t, 2.1, 2.6);
    if (fade > 0) {
      const pr = Math.max(4.5, base * 1.05 * LOOK.pin);
      // a pin: white rim with a soft drop shadow, the colour inside, a white centre
      const badge = (x, y, r, c) => {
        ctx.shadowColor = 'rgba(30, 50, 90, .28)'; ctx.shadowBlur = r * 1.6; ctx.shadowOffsetY = r * .3;
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r * 1.4, 0, Math.PI * 2); ctx.fill();
        ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r * .42, 0, Math.PI * 2); ctx.fill();
      };
      PINS.forEach(pin => {
        const s = out(seg(t, T.arcs[0] + pin.i * .07, T.arcs[0] + pin.i * .07 + .9));
        if (s <= 0) return;
        const a = toVec(pin);
        ctx.beginPath();
        let started = false, last = null, d = 0;
        for (let q = 0; q <= 40; q++) {
          const u = q / 40 * s, sl = slerp(a, HOMEV, u); d = sl.d;
          const ll = fromVec(sl.v), lift = 1 + .22 * d * Math.sin(Math.PI * u);
          const pp = project(Math.sin(ll.lat * RAD), Math.cos(ll.lat * RAD), ll.lon * RAD, lift);
          if (pp.z < -.05) { started = false; continue; }
          started ? ctx.lineTo(pp.x, pp.y) : ctx.moveTo(pp.x, pp.y);
          started = true; last = pp;
        }
        // a soft white casing under each arc keeps it readable over the filled cells
        const lw = Math.max(2, pr * .3 * LOOK.arc / LOOK.pin);
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.globalAlpha = .9 * fade; ctx.strokeStyle = '#fff'; ctx.lineWidth = lw + 4;
        ctx.shadowColor = 'rgba(255,255,255,.9)'; ctx.shadowBlur = 8;
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = fade; ctx.strokeStyle = pin.c; ctx.lineWidth = lw;
        ctx.stroke();
        if (last && s < 1) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(last.x, last.y, ctx.lineWidth * 1.4, 0, Math.PI * 2); ctx.fill(); }
        const pp = project(Math.sin(pin.lat * RAD), Math.cos(pin.lat * RAD), pin.lon * RAD);
        if (pp.z > .05) {
          const pulse = (t * 1.1 + pin.i * .13) % 1;
          ctx.globalAlpha = fade * .5 * (1 - pulse); ctx.fillStyle = pin.c;
          ctx.beginPath(); ctx.arc(pp.x, pp.y, pr * (1 + 2.2 * pulse), 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = fade;
          badge(pp.x, pp.y, pr, pin.c);
        }
      });
      // home: brightens as the arcs arrive
      const hp = project(Math.sin(HOME.lat * RAD), Math.cos(HOME.lat * RAD), HOME.lon * RAD);
      const glow = seg(t, 1.2, 2.0);
      if (hp.z > 0 && glow > 0) {
        const hr = Math.max(6, base * 1.5 * LOOK.pin) * (1 + .25 * Math.sin(t * 7)), halo = ctx.createRadialGradient(hp.x, hp.y, 0, hp.x, hp.y, hr * 4);
        halo.addColorStop(0, 'rgba(255,255,255,.9)'); halo.addColorStop(.3, 'rgba(20,200,255,.45)'); halo.addColorStop(1, 'rgba(20,200,255,0)');
        ctx.globalAlpha = glow * fade; ctx.fillStyle = halo;
        ctx.beginPath(); ctx.arc(hp.x, hp.y, hr * 4, 0, Math.PI * 2); ctx.fill();
        badge(hp.x, hp.y, hr, HOME_C);
      }
    }

    // a train of light rings rides the wave
    if (rp > 0 && rp < 1) {
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
      [0, 1, 2].forEach(n => {
        const rr = front - n * WAVE * 1.1;
        if (rr <= 0) return;
        ctx.globalAlpha = (.55 - n * .17) * (1 - rp);
        ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke();
      });
    }
    ctx.globalAlpha = 1;

    // behind the wave the ocean opens onto the crowd: cut the hole in the canvas itself
    if (rp > 0) {
      const hole = Math.max(0, front - 110);
      const cut = ctx.createRadialGradient(cx, cy, hole, cx, cy, hole + 140);
      cut.addColorStop(0, 'rgba(0,0,0,1)'); cut.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = cut;
      if (hole > 0) { ctx.beginPath(); ctx.arc(cx, cy, hole + 1, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
    }
  };

  /* ---------- Run ---------- */
  const SKIP = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
  let revealed = false, done = false, t0 = 0;
  const reveal = () => {                       // the crowd starts fading in under the ripple
    if (revealed) return;
    revealed = true;
    root.classList.add('intro-crowd');
  };
  const release = () => {                      // headline and copy animate in once the ripple has cleared
    root.classList.remove('is-intro', 'intro-crowd');
  };
  const cleanup = () => {
    if (done) return;
    done = true;
    SKIP.forEach(e => removeEventListener(e, skip));
    removeEventListener('resize', size);
    release();
    box.remove();
  };
  const skip = () => {
    reveal(); release();
    box.classList.add('is-out');
    setTimeout(cleanup, 900);
    done = done || false;
    SKIP.forEach(e => removeEventListener(e, skip));
    t0 = -1;                                    // stop drawing
  };
  const FREEZE = parseFloat(new URLSearchParams(location.search).get('globe-t'));   // design review: ?globe-t=2.8 holds that moment
  let clock = 0, prev = 0;
  const frame = now => {
    if (t0 === -1 || done) return;
    if (!t0) t0 = now;
    clock += prev ? Math.min(now - prev, 34) / 1000 : 0;   // cap each step at ~2 frames: hitches slow it, never jump it
    prev = now;
    const t = isNaN(FREEZE) ? clock : FREEZE;
    if (t >= REVEAL) reveal();
    if (t >= END) return cleanup();
    draw(t);
    requestAnimationFrame(frame);
  };
  if (isNaN(FREEZE)) SKIP.forEach(e => addEventListener(e, skip, { passive: true }));
  requestAnimationFrame(frame);
})();
