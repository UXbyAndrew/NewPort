/* About: hero reveal, photo chips, rules compare, photo pile and viewer. No dependencies. */
{
  document.documentElement.classList.add('js');
  const yr = document.querySelector('[data-year]'); if (yr) yr.textContent = new Date().getFullYear();
  { let d = 0; const h = document.querySelector('.open h1');
    const wrap = n => { if (n.nodeType === 3) { const f = document.createDocumentFragment(); n.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) { f.append(w); return; } const o = document.createElement('span'); o.className = 'wd'; const i = document.createElement('span'); i.style.setProperty('--d', d++); i.textContent = w; o.append(i); f.append(o); }); n.replaceWith(f); } else [...n.childNodes].forEach(wrap); };
    [...h.childNodes].forEach(wrap); h.classList.add('split'); }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const rev = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rev.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('[data-r]').forEach(el => rev.observe(el));

  // 01 chips
  const pop = document.querySelector('.pop'), popImg = pop.querySelector('img'), popCap = pop.querySelector('p');
  const showPop = c => { const r = c.getBoundingClientRect(); popImg.src = c.querySelector('img').src; popCap.textContent = c.dataset.cap;
    // flip the print below the chip when there isn't room above it in the viewport
    const im = c.querySelector('img'), w = Math.min(300, innerWidth * .6), h = w * (im.naturalHeight / im.naturalWidth || .75) + 56;
    const below = r.top - h < 12; pop.classList.toggle('below', below);
    pop.style.left = (r.left + r.width / 2) + 'px'; pop.style.top = (below ? r.bottom : r.top) + 'px'; pop.classList.add('on'); };
  document.querySelectorAll('.chip').forEach(c => {
    c.addEventListener('pointerenter', () => showPop(c)); c.addEventListener('focus', () => showPop(c));
    c.addEventListener('pointerleave', () => pop.classList.remove('on')); c.addEventListener('blur', () => pop.classList.remove('on'));
  });
  addEventListener('scroll', () => pop.classList.remove('on'), { passive: true });

  // 02 bench: one example per rule, drag to compare, callouts say why
  const CO = {
    s: [['l','s1','Shouting banner'],['l','s2','Upsells at the worst moment'],['l','s3','Four equal buttons'],['r','s4','Just what you pay'],['r','s5','One clear action'],['r','s6','Code tucked away']],
    c: [['l','c1','Says nothing'],['l','c2','Placeholder as label'],['l','c3','Guess the icons'],['r','c4','Names the task'],['r','c5','Labels stay visible'],['r','c6','Says what happens next']],
    h: [['l','h1','Error in robot'],['l','h2','Wiped their input'],['l','h3','Tiny targets'],['r','h4','Keeps what they typed'],['r','h5','Says how to fix it'],['r','h6','Thumb-sized']],
    i: [['l','i1','Default by gut'],['l','i2','"Trust us"'],['r','i3','Default from data'],['r','i4','Shows the why']]
  };
  const NAMES = { s: 'simplicity', c: 'clarity', h: 'human', i: 'informed' };
  const tabs = [...document.querySelectorAll('.fd')], withLbl = document.querySelector('[data-with]');
  const cmp = document.querySelector('.cmp'), frm = cmp.querySelector('.frame'), rng = cmp.querySelector('.rng'), cos = cmp.querySelector('.cos');
  let cur = 's';
  const place = () => {
    const sc = cmp.querySelector(`.scene[data-k="${cur}"]`), cr = cmp.getBoundingClientRect(), fr = frm.getBoundingClientRect();
    cos.innerHTML = CO[cur].map(([side, id, t]) => `<span class="co ${side}" data-id="${id}">${side === 'l' ? `<b></b><i></i>` : `<i></i><b></b>`}</span>`).join('');
    [...cos.children].forEach((el, n) => {
      const [side, id, t] = CO[cur][n]; el.querySelector('b').textContent = t;
      const tg = sc.querySelector(`[data-co="${id}"]`); if (!tg) return;
      const r = tg.getBoundingClientRect();
      el.style.top = (r.top + r.height / 2 - cr.top) + 'px';
      if (side === 'l') el.style.right = (cr.right - fr.left + 6) + 'px'; else el.style.left = (fr.right - cr.left + 6) + 'px';
      requestAnimationFrame(() => setTimeout(() => el.classList.add('on'), n * 60));
    });
    // keep labels on the same side from overlapping
    ['l', 'r'].forEach(sd => { let last = -1e9; [...cos.querySelectorAll('.co.' + sd)].sort((a, b) => parseFloat(a.style.top) - parseFloat(b.style.top)).forEach(el => { let t = parseFloat(el.style.top); if (t - last < 38) { t = last + 38; el.style.top = t + 'px'; } last = t; }); });
    // small screens: tags sit on the card with a short leader line to what they describe.
    // Only the "without" tags, and only while the old version is in view.
    cmp.querySelectorAll('.ti').forEach(t => t.remove());
    const scr = sc.getBoundingClientRect(), tis = [];
    CO[cur].forEach(([side, id, t], n) => {
      if (side !== 'l') return; // phones show only the "without" notes
      const tg = sc.querySelector(`[data-co="${id}"]`); if (!tg) return;
      const el = document.createElement('span'); el.className = 'ti ' + side;
      el.innerHTML = '<b></b><i></i>'; el.querySelector('b').textContent = t; sc.append(el);
      // aim at the visible content of the target, not its empty box
      const rg = document.createRange(); rg.selectNodeContents(tg); let r = rg.getBoundingClientRect();
      if (!r.width || !r.height) r = tg.getBoundingClientRect();
      // the tag sits just above what it describes, so it never hides it
      el.style.top = (r.top - scr.top - 17) + 'px';
      tis.push({ el, side, r, n });
    });
    ['l', 'r'].forEach(sd => { let last = -1e9; tis.filter(o => o.side === sd).sort((a, b) => parseFloat(a.el.style.top) - parseFloat(b.el.style.top)).forEach(({ el }) => { let t = parseFloat(el.style.top); if (t - last < 32) { t = last + 32; el.style.top = t + 'px'; } last = t; }); });
    tis.forEach(({ el, side, r, n }) => {
      const b = el.querySelector('b').getBoundingClientRect(), ln = el.querySelector('i'), er = el.getBoundingClientRect();
      const tx = side === 'l' ? r.left + Math.min(12, r.width / 2) : r.right - Math.min(12, r.width / 2);
      const ty = r.top + Math.min(1, r.height / 2);
      const sx = Math.min(b.right - 10, Math.max(b.left + 10, tx)), sy = ty >= b.bottom ? b.bottom : ty <= b.top ? b.top : b.top + b.height / 2;
      const dx = tx - sx, dy = ty - sy;
      ln.style.left = (sx - er.left) + 'px'; ln.style.top = (sy - er.top) + 'px';
      ln.style.width = Math.max(0, Math.hypot(dx, dy)) + 'px';
      ln.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
      setTimeout(() => el.classList.add('on'), 80 + n * 60);
    });
  };
  const pick = k => {
    cur = k;
    tabs.forEach(t => t.setAttribute('aria-selected', t.dataset.k === k));
    cmp.querySelectorAll('.scene').forEach(s => s.classList.toggle('on', s.dataset.k === k));
    withLbl.textContent = 'With ' + NAMES[k];
    place();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { pick(t.dataset.k); sweep(); });
    t.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); const n = tabs[(i + d + 4) % 4]; n.focus(); pick(n.dataset.k); });
  });
  const setP = (v, anim) => {
    const a = !!anim && !reduced; v = +v;
    frm.classList.toggle('anim', a); cmp.classList.toggle('anim', a);
    frm.style.setProperty('--p', v + '%'); rng.value = v; cmp.classList.toggle('better', v < 50);
    // past the middle, the side being covered loses its callouts: full at 50%, gone at the end
    cmp.style.setProperty('--fl', Math.min(1, v / 50)); cmp.style.setProperty('--fr', Math.min(1, (100 - v) / 50));
  };
  const narrowBench = () => innerWidth <= 760;
  rng.addEventListener('input', () => setP(rng.value, false));
  const sweep = () => {
    // phones open on the old version so the "without" notes lead; desktop opens split down the middle
    const rest = narrowBench() ? 92 : 50;
    if (reduced) { setP(rest); return; }
    if (narrowBench()) { setP(62, true); setTimeout(() => setP(rest, true), 650); }
    else { setP(88, true); setTimeout(() => setP(rest, true), 650); }
  };
  addEventListener('resize', place);
  if (document.fonts) document.fonts.ready.then(place);
  pick('s'); if (narrowBench()) setP(92);
  new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { place(); sweep(); o.disconnect(); } }), { threshold: .5 }).observe(cmp);

  // 04 pile: scroll progress spreads the prints from a stack to the table
  const pile = document.querySelector('.pile'), prs = [...document.querySelectorAll('.pr')], sub = document.querySelector('.pile__h .sub');
  const TD = [[-38,-28,-4],[-4,-32,3],[36,-26,5],[-42,6,3],[42,4,-3],[-26,30,-5],[4,32,2],[32,30,4]];
  const TM = [[-31,-36,-4],[0,-38,3],[31,-35,5],[-31,22,3],[0,23,-3],[31,21,-4],[-16,40,4],[16,41,-3]];
  const P = prs.map((_, i) => [(i % 3 - 1) * 14, ((i * 7) % 5 - 2) * 9, ((i * 37) % 25) - 12]);
  const ease = t => 1 - Math.pow(1 - t, 3);
  let pp = 0, running = false;
  const frame = () => {
    const r = pile.getBoundingClientRect(), span = r.height - innerHeight;
    const goal = Math.min(1, Math.max(0, -r.top / (span * .78)));
    pp += (goal - pp) * .14; if (Math.abs(goal - pp) < .0005) pp = goal;
    const p = pp;
    const narrow = innerWidth <= 860, T = narrow ? TM : TD, sx = 1;
    prs.forEach((el, i) => {
      const t = ease(Math.min(1, Math.max(0, (p - i * .035) / .72)));
      const [tx, ty, tr] = T[i], [px, py, pr] = P[i];
      const x = px + (tx * sx * innerWidth / 100 - px) * t, y = py + (ty * innerHeight / 100 - py) * t, rot = pr + (tr - pr) * t;
      el.style.transform = `translate(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px)) rotate(${rot.toFixed(2)}deg) scale(${(1.15 - .15 * t).toFixed(3)})`;
      el.style.setProperty('--r', rot.toFixed(2) + 'deg');
      el.style.zIndex = 10 - i;
      el.style.setProperty('--o', Math.max(0, (t - .85) / .15).toFixed(2));
    });
    sub.style.setProperty('--o', Math.max(0, (p - .85) / .15).toFixed(2));
  };
  if (!reduced) {
    const loop = () => { const before = pp; frame(); const r = pile.getBoundingClientRect(); const goal = Math.min(1, Math.max(0, -r.top / ((r.height - innerHeight) * .78)));
      if (Math.abs(goal - pp) > .0005 || before !== pp) requestAnimationFrame(loop); else running = false; };
    const req = () => { if (!running) { running = true; requestAnimationFrame(loop); } };
    addEventListener('scroll', req, { passive: true }); addEventListener('resize', req);
    { const r = pile.getBoundingClientRect(); pp = Math.min(1, Math.max(0, -r.top / ((r.height - innerHeight) * .78))); } frame(); }

  // 04 viewer: the print flies from the table to centre stage, and back again on close
  const lb = document.querySelector('.lb2'), lbImg = lb.querySelector('.lb2__img'), lbCap = lb.querySelector('.lb2__cap p'), lbCt = lb.querySelector('.lb2__cap span'), lbTh = lb.querySelector('.lb2__th'), lbSt = lb.querySelector('.lb2__st');
  const pad = n => String(n).padStart(2, '0');
  const tints = prs.map(() => '#333');
  prs.forEach((el, i) => { const im = el.querySelector('img'); const go = () => { try { const c = document.createElement('canvas'); c.width = c.height = 6; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 6, 6); const d = x.getImageData(0, 0, 6, 6).data; let r = 0, g = 0, b = 0; for (let k = 0; k < d.length; k += 4) { r += d[k]; g += d[k + 1]; b += d[k + 2]; } const n = d.length / 4; tints[i] = `rgb(${r / n | 0},${g / n | 0},${b / n | 0})`; } catch (e) {} }; im.complete ? go() : im.addEventListener('load', go); });
  lbTh.innerHTML = prs.map((el, i) => `<button type="button" aria-label="Photo ${i + 1}"><img src="${el.querySelector('img').src}" alt=""></button>`).join('');
  const thBtns = [...lbTh.children];
  let li = 0, back = null, busy = false;
  const fill = (i, dir) => {
    li = (i + prs.length) % prs.length; const el = prs[li], im = el.querySelector('img');
    lbImg.src = im.src; lbImg.alt = im.alt;
    lbCap.textContent = el.querySelector('figcaption').textContent; lbCt.textContent = pad(li + 1) + ' / ' + pad(prs.length);
    lb.style.setProperty('--tint', tints[li]);
    thBtns.forEach((b, k) => b.setAttribute('aria-current', k === li));
    if (dir) { lbImg.style.setProperty('--dx', (dir * 28) + 'px'); lbImg.classList.remove('swap'); void lbImg.offsetWidth; lbImg.classList.add('swap'); }
  };
  const target = im => { const s = lbSt.getBoundingClientRect(), ar = im.naturalWidth / im.naturalHeight || 1; let w = s.width, h = w / ar; if (h > s.height) { h = s.height; w = h * ar; } return { left: s.left + (s.width - w) / 2, top: s.top + (s.height - h) / 2, width: w, height: h }; };
  const fly = (el, toViewer) => new Promise(res => {
    const im = el.querySelector('img'), src = im.getBoundingClientRect(), t = target(im), r = parseFloat(el.style.getPropertyValue('--r')) || 0;
    const f = document.createElement('img'); f.className = 'fly'; f.src = im.src;
    Object.assign(f.style, { left: t.left + 'px', top: t.top + 'px', width: t.width + 'px', height: t.height + 'px' }); document.body.append(f);
    const s = src.width / t.width, dx = (src.left + src.width / 2) - (t.left + t.width / 2), dy = (src.top + src.height / 2) - (t.top + t.height / 2);
    const small = `translate(${dx}px,${dy}px) rotate(${r}deg) scale(${s})`, big = 'none';
    const go = () => { const a = f.animate([{ transform: toViewer ? small : big }, { transform: toViewer ? big : small }], { duration: toViewer ? 900 : 800, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' });
      a.onfinish = () => { if (toViewer) { lbImg.style.opacity = 1; requestAnimationFrame(() => requestAnimationFrame(() => { f.remove(); lbImg.style.opacity = ''; res(); })); } else { f.remove(); res(); } }; };
    (f.decode ? f.decode() : Promise.resolve()).catch(() => {}).then(go);
  });
  const openLb = async i => {
    if (busy) return; busy = true; back = document.activeElement; fill(i);
    document.body.style.overflow = 'hidden'; lb.classList.add('on');
    if (lbImg.decode) await lbImg.decode().catch(() => {});
    if (!reduced) { prs[li].classList.add('gone'); await fly(prs[li], true); }
    lb.classList.add('ready'); lb.querySelector('.lb2__x').focus(); busy = false;
  };
  const closeLb = async () => {
    if (busy) return; busy = true; lb.classList.remove('ready');
    const el = prs[li]; prs.forEach(p => p.classList.remove('gone'));
    if (!reduced) { el.classList.add('gone'); lbImg.style.transition = 'none'; lbImg.style.opacity = 0; lb.querySelector('.lb2__bg').style.opacity = 0; await fly(el, false); lbImg.style.transition = ''; lbImg.style.opacity = ''; lb.querySelector('.lb2__bg').style.opacity = ''; el.classList.remove('gone'); }
    lb.classList.remove('on'); document.body.style.overflow = ''; if (back) back.focus(); busy = false;
  };
  const step = d => { prs[li].classList.remove('gone'); fill(li + d, d); prs[li].classList.add('gone'); };
  prs.forEach((el, i) => {
    el.tabIndex = 0; el.setAttribute('role', 'button'); el.setAttribute('aria-label', 'View larger: ' + el.querySelector('figcaption').textContent);
    el.addEventListener('click', () => openLb(i)); el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(i); } });
  });
  thBtns.forEach((b, k) => b.addEventListener('click', () => { if (k !== li) step(k - li); }));
  lb.querySelector('.lb2__x').addEventListener('click', closeLb);
  lb.querySelector('.lb2__pv').addEventListener('click', () => step(-1));
  lb.querySelector('.lb2__nx').addEventListener('click', () => step(1));
  lb.addEventListener('click', e => { if (e.target.classList.contains('lb2__bg') || e.target === lbSt) closeLb(); });
  addEventListener('keydown', e => { if (!lb.classList.contains('ready')) return; if (e.key === 'Escape') closeLb(); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
  let tx0 = null; lb.addEventListener('touchstart', e => tx0 = e.touches[0].clientX, { passive: true });
  lb.addEventListener('touchend', e => { if (tx0 == null) return; const d = e.changedTouches[0].clientX - tx0; if (Math.abs(d) > 50) step(d < 0 ? 1 : -1); tx0 = null; });


  // 05 where I've been: pixel map baked from Natural Earth land (Mercator, lon -140..165, lat -2..74)
  const tr = document.querySelector('.trips');
  if (tr) {
    const ROWS = 60, COLS = 160, B64 = 'APgP2wAP//4AAAAAAwAP/9ogGAAA/G3fgA///AAAAAAGAh///zgAAAD/z7/AD//8AAAAAAYHL///+BwAAf/nP8AP//wAAAAADgf////4PwD/////z/////////////////4ffwIf+7/8D//+CAAHwAMP///////8Ag/xn/wH//wAAAfAAI////////yfz/PMfAf/+AAAH+AAZ////////7/n////////////9//3////////AAe/E+P8AP///8ADsACAAAAAAAAAAIERsPwA////gAHgAYAAAAAAAAAAAAPgfAH///+AEYADAAAAAAAAAAAAD+L8B/t//wAeAAAAAAAAAAD///////////////////////////////5eA/ADwAH7////////////////yg8D8AEAA/f///////////////+EDgHwAAAH7////////////////4DwAeAAAA/v////////////////APgA4AAAD+f//////////+X///8AeQAgAAAP5v//////////43///wD5AAAAAA/n//////////BGP///gH+AAAADBcP/////////4A4////gf4AAAAMCz//////////AHh////B/wAAAA4OP/////////8AeB////P/gAAAHgz//////////gBwH///+//AAAA3H///////////4HAP///7/8AAADc////////////gYA//////wAAAB3///////////+BAD/////9AAAAA////////////oAAD/////HAAAAf///////////+gAAP////8cAAAB////////////6AAA/////0AAAAD///f3///////AAAD/////gAAAAH9/l8///////4AAAP////gAAAAH/b+D7///////nAAA////+AAAAAfj3xHn//////wYAAD////gAAAAB8J///f//////BAAAP///8AAAAAPwg3/5/////9YEAAAf///wAAAAAeAzf/z/////xgwAAB////AAAAAAn4A////////jGAAAD///4AAAAAD/gAP//////8LwAAAD///AAAAAAf/AA///////4MAAAAP//4AAAAAD//PX///////gAAAAAf/7gAAAAAP//////////+AAAAAB/4CAAAAAB/////v/////4AAAAAC/gMAAAAAP/////P/////gAAAAAF8AAAAAAB////3+g////8AAAAAAHwDAAAAAH////P/h////oAAAAAAPjDAAAAA////+/+D/z/wAAAAAAA+MBgAAAB////5/wH+P7AAAAAAAA/gAAAAAH////3+APgfwMAAAAAAA/gAAAAAf////PgA8B/AwAAAAAAAfAAAAAD/////4ADwB+BAAAAAAAAMEAAAAH////8AAHAF4AAAAAAAAAw/gAAAP/////AAYATAIAAAAAAAA//AAAA/////8AAwBAAwAAAAAAAAf+AAAB/////gABACAjAAAAAAAAB//AAABo///+AAABsHAAAAAAAAAP/+AAAAA///wAAADw4AAAAAAAAB//4AAAAD//+AAAAHP2gAAAAAAAH//8AAAAP//wAAAAMewwAA';
    const bits = Uint8Array.from(atob(B64), ch => ch.charCodeAt(0));
    const isLand = (r, c) => (bits[(r * COLS + c) >> 3] >> (7 - ((r * COLS + c) & 7))) & 1;
    const merc = l => Math.log(Math.tan(Math.PI / 4 + l * Math.PI / 360));
    const M0 = merc(-2), M1 = merc(74);
    // no trip order or home base is implied: cities light up west to east
    const P = [['Florida',-81.9,28.2],['Chicago',-87.63,41.88],['California',-119.6,36.4],['Cozumel',-86.95,20.42],['Lisbon',-9.14,38.72],['London',-.13,51.5],['Edinburgh',-3.19,55.95],['Dublin',-6.26,53.35],['Galway',-9.05,53.27],['Oslo',10.75,59.91],['Bergen',5.32,60.39],['Amsterdam',4.9,52.37],['Paris',2.35,48.86],['Florence',11.25,43.77],['Rome',12.5,41.9],['Tokyo',139.69,35.69],['Kyoto',135.77,35.01]];
    // label offsets in px at a 1300px-wide map: [text, lon, lat, dx, dy, right-aligned]
    const TAGS = [['Chicago',-87.63,41.88,10,-30],['Florida',-81.9,28.2,12,-6],['California',-119.6,36.4,-16,14],['Cozumel',-86.95,20.42,-12,4,1],['Europe · 11 cities',20,57,14,-12],['Tokyo · Kyoto',139,35.5,-12,18,1]];
    const TAGS_S = [['N. America · 4',-100,33,-10,-50],['Europe · 11',-2,60,-20,-44],['Japan · 2',138,36,-12,14,1]];
    const PH = [['life-lisbon-800.webp','Lisbon',-9.14,38.72,-170,90],['life-rome-800.webp','Rome',12.5,41.9,90,140],['life-kyoto-800.webp','Kyoto',135.77,35.01,-120,-150]];
    const stage = tr.querySelector('.trips__stage'), cv = stage.querySelector('canvas'), x = cv.getContext('2d');
    let prog = 0, W = 0, k = 1, cols = COLS, rows = ROWS, cell = 1, land = [];
    const cellOf = (lon, lat) => [Math.floor((lon + 140) / 305 * cols), Math.floor((M1 - merc(lat)) / (M1 - M0) * rows)];
    const ctr = (lon, lat) => { const [c, r] = cellOf(lon, lat); return [(c + .5) * cell, (r + .5) * cell]; };
    const build = () => {
      W = stage.clientWidth; k = W < 700 ? 2 : 1; cols = COLS / k; rows = Math.floor(ROWS / k); cell = W / cols; land = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        let s = 0; for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) s += isLand(r * k + i, c * k + j);
        if (s * 2 >= k * k) land.push([c, r]);
      }
      const dpr = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(W * dpr); cv.height = Math.round(rows * cell * dpr);
      cv.style.height = rows * cell + 'px'; x.setTransform(dpr, 0, 0, dpr, 0, 0);
      stage.querySelectorAll('.tg,.ph,.ln').forEach(n => n.remove());
      const wide = W >= 860, s = Math.max(.72, W / 1300);
      for (const [t, lon, lat, dx, dy, r] of (wide ? TAGS : TAGS_S)) { const [a, b] = ctr(lon, lat), e = document.createElement('span');
        e.className = 'tg' + (r ? ' r' : ''); e.textContent = t; e.style.left = a + dx * s + 'px'; e.style.top = b + dy * s + 'px'; stage.append(e); }
      if (wide) {
        const sz = 104 * s; let lines = '';
        for (const [src, cap, lon, lat, dx, dy] of PH) { const [a, b] = ctr(lon, lat), f = document.createElement('figure');
          f.className = 'ph'; f.style.cssText = `left:${a + dx * s - sz / 2}px;top:${b + dy * s - sz / 2}px;width:${sz}px`;
          f.innerHTML = `<img src="assets/img/${src}" alt="" loading="lazy" width="800" height="800"><figcaption>${cap}</figcaption>`; stage.append(f);
          lines += `<line x1="${a}" y1="${b}" x2="${a + dx * s}" y2="${b + dy * s}"/>`; }
        stage.insertAdjacentHTML('afterbegin', `<svg class="ln">${lines}</svg>`);
      }
      draw();
    };
    const sq = (c, r, col, z = 1) => { const g = cell * (k > 1 ? .8 : .75) * z, o = (cell - g) / 2; x.fillStyle = col; x.fillRect(c * cell + o, r * cell + o, g, g); };
    const draw = () => {
      x.clearRect(0, 0, W, rows * cell);
      // the crop dissolves at its edges (fade plus a fixed pixel dither) so the map never looks cut off
      for (const [c, r] of land) {
        const e = Math.min(1, Math.min(c, cols - 1 - c) / (cols * .06), r / (rows * .24), (rows - 1 - r) / (rows * .16));
        const a = e * e * (3 - 2 * e), h = ((c * 73856093) ^ (r * 19349663)) >>> 0;
        if (a < 1 && (h % 997) / 997 > a * 1.25) continue;
        sq(c, r, `rgba(46,46,54,${.35 + .65 * a})`);
      }
      const pts = P.map(([, lon, lat]) => cellOf(lon, lat));
      pts.forEach(([c, r], i) => { if (i >= prog) return;
        for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) { const d = Math.abs(dr) + Math.abs(dc); if (d && d <= 2) sq(c + dc, r + dr, `rgba(56,209,255,${d === 1 ? .45 : .18})`); }
        sq(c, r, '#38d1ff'); });
    };
    P.sort((p, q) => p[1] - q[1]); const N = P.length;
    if (reduced) { prog = N; tr.classList.add('done'); }
    build();
    let rw = W; new ResizeObserver(() => { if (stage.clientWidth !== rw) { rw = stage.clientWidth; build(); } }).observe(stage);
    if (!reduced) new IntersectionObserver((es, o) => es.forEach(e => { if (!e.isIntersecting) return; o.disconnect();
      const t0 = performance.now(), dur = 2600;
      const tick = now => { const p = Math.min(1, (now - t0) / dur); prog = (1 - (1 - p) ** 2) * N; draw();
        if (p < 1) requestAnimationFrame(tick); else { prog = N; draw(); tr.classList.add('done'); } };
      requestAnimationFrame(tick); }), { threshold: .35 }).observe(stage);
  }
}
