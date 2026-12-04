/* SKILLZ case study: belt-rank chapters + scroll scenes. No dependencies. */
(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) root.classList.add('reduced');
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ease = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const y = $('[data-year]'); if (y) y.textContent = new Date().getFullYear();

  /* reveal */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  $$('[data-r]').forEach(el => io.observe(el));

  /* count-ups: always land on the final value */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, to = +el.dataset.count, suf = el.dataset.suf || '';
    if (reduced) return;
    const t0 = performance.now();
    const step = now => { const p = clamp((now - t0) / 1400, 0, 1); el.textContent = Math.round(to * ease(p)) + suf; if (p < 1) requestAnimationFrame(step); else el.textContent = to + suf; };
    requestAnimationFrame(step);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* HMW accordion */
  $$('.q__btn').forEach(b => b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') === 'true';
    b.setAttribute('aria-expanded', !open); b.nextElementSibling.hidden = open;
  }));

  /* chapters: the belt colour follows the chapter you're in */
  const BELT = { white: '#f1efe8', yellow: '#f5c518', orange: '#f28c28', green: '#2bb673', blue: '#2f7cf6', black: '#f1efe8' };
  const chapters = $$('[data-ch]');
  const beltLinks = $$('.belt a');
  const num = $('[data-ch-num]'), name = $('[data-ch-name]');
  let curCh = -1;
  const setChapter = sec => {
    const n = sec ? +sec.dataset.ch : 0;
    if (n === curCh) return; curCh = n;
    root.style.setProperty('--belt', sec ? BELT[sec.dataset.belt] : '#f1efe8');
    beltLinks.forEach((a, i) => { a.classList.toggle('is-on', i === n - 1); a.classList.toggle('is-done', i < n - 1); });
    num.textContent = String(n).padStart(2, '0'); name.textContent = sec ? sec.dataset.name : 'SKILLZ';
  };

  /* ---------- scroll scenes ---------- */
  const scenes = $$('[data-scene]');
  const prog = new Map(scenes.map(s => [s, { p: 0, t: 0 }]));
  const progressOf = s => { const r = s.getBoundingClientRect(), len = s.offsetHeight - innerHeight; return clamp(-r.top / Math.max(len, 1), 0, 1); };

  // audit: one annotation at a time, the screenshot zooms to it
  const audit = $('[data-scene="audit"]');
  const notes = audit ? $$('[data-notes] li', audit) : [];
  const hots = audit ? $$('.hot', audit) : [];
  const shot = audit && $('.audit__frame img', audit);
  let auditIdx = -2;
  const runAudit = p => {
    const n = notes.length;
    const idx = p > .94 ? n : Math.min(n - 1, Math.floor(p / .94 * n));
    if (idx === auditIdx) return; auditIdx = idx;
    notes.forEach((li, i) => li.classList.toggle('is-on', i === idx || idx === n));
    hots.forEach((h, i) => h.classList.toggle('is-on', i === idx));
    if (idx >= 0 && idx < n) {
      const h = hots[idx];
      shot.style.setProperty('--zx', h.style.getPropertyValue('--x')); shot.style.setProperty('--zy', h.style.getPropertyValue('--y'));
      shot.style.setProperty('--z', innerWidth > 900 ? 1.7 : 1.45);
    } else shot.style.setProperty('--z', 1);
  };

  // sort: 18 programs from one flat row into the mega menu
  const sortSec = $('[data-scene="sort"]');
  const PROGRAMS = ['Mini SKILLZ', 'Early SKILLZ', 'Basic SKILLZ', 'Core SKILLZ', 'Extreme SKILLZ', 'Elite SKILLZ', 'SKILLZ Signature', 'Warrior SKILLZ', 'SKILLZ Fit',
    'VIP Gold Workshops', 'Spectrum SKILLZ', 'Bonus Drills', 'Life SKILLZ', 'Demo SKILLZ', 'Virtual SKILLZ', 'Staff Development', 'Yoga SKILLZ', 'Planners'];
  const CORE = 5;
  let chips = [], sortGeom = null;
  if (sortSec && !reduced) {
    const pile = $('[data-pile]', sortSec);
    // shuffle the order so the flat row looks like the original jumble
    const order = [8, 2, 13, 0, 11, 5, 15, 3, 9, 16, 1, 6, 12, 4, 10, 14, 7, 17];
    chips = order.map(i => { const c = document.createElement('span'); c.className = 'prog' + (i < CORE ? ' is-core' : ''); c.textContent = PROGRAMS[i]; c.dataset.i = i; pile.appendChild(c); return c; });
  }
  const measureSort = () => {
    if (!chips.length) return;
    const board = $('.sort__board', sortSec), bw = board.clientWidth;
    const br = board.getBoundingClientRect();
    // flat layout: wrap chips in rows like the old nav
    let x = 0, yy = 0; const gap = 8, rowH = 40, flat = [];
    chips.forEach(c => { const w = c.offsetWidth; if (x + w > bw) { x = 0; yy += rowH; } flat.push([x, yy]); x += w + gap; });
    // end layout: core programs land on the menu's column headings, the rest fold into the other categories
    const heads = $$('.mm__col b', sortSec).map(b => b.getBoundingClientRect());
    const cats = $$('.mm__cats li', sortSec).map(li => li.getBoundingClientRect());
    const mmShown = $('.mm', sortSec); const shift = parseFloat(getComputedStyle(mmShown).transform.split(',')[5]) || 0;
    let other = 0;
    const end = chips.map(c => {
      const i = +c.dataset.i;
      if (i < CORE) { const r = heads[i]; return r && r.width ? [r.left - br.left - 12, r.top - br.top - 8 - shift, 1, i] : [0, 0, 0, i]; }
      const r = cats[1 + (other++ % 3)];
      return [r.left - br.left + 10, r.top - br.top + 8 - shift, .45, i];
    });
    sortGeom = { flat, end };
  };
  const runSort = p => {
    if (!sortGeom) return;
    const mm = ease((p - .62) / .2);
    sortSec.style.setProperty('--mm', mm.toFixed(3));
    $('.mm', sortSec).style.setProperty('--mm', mm.toFixed(3));
    $('.sort', sortSec).classList.toggle('is-sorted', p > .55);
    chips.forEach((c, k) => {
      const [fx, fy] = sortGeom.flat[k], [ex, ey, es, i] = sortGeom.end[k];
      const t = ease((p - .18 - k * .012) / .38);
      const x = fx + (ex - fx) * t, yv = fy + (ey - fy) * t, s = 1 + (es - 1) * t;
      const fade = i < CORE ? 1 - ease((p - .74) / .12) : 1 - ease((t - .55) / .45);
      c.style.transform = `translate(${x.toFixed(1)}px, ${yv.toFixed(1)}px) scale(${s.toFixed(3)})`;
      c.style.opacity = fade.toFixed(3);
    });
  };

  // fidelity: sketch → test → ship
  const fid = $('[data-scene="fid"]');
  const steps = fid ? $$('[data-step]', fid) : [], frames = fid ? $$('[data-frame]', fid) : [];
  let fidIdx = -1;
  const runFid = p => { const i = p < .34 ? 0 : p < .67 ? 1 : 2; if (i === fidIdx) return; fidIdx = i; steps.forEach((s, k) => s.classList.toggle('is-on', k === i)); frames.forEach((f, k) => f.classList.toggle('is-on', k === i)); };

  // reel: final screens slide sideways
  const reelSec = $('[data-scene="reel"]'), reel = reelSec && $('[data-reel]', reelSec);
  let reelDist = 0;
  const measureReel = () => { if (reel) reelDist = Math.max(0, reel.scrollWidth - innerWidth); };
  const runReel = p => { reel.style.transform = `translate3d(${(-ease((p - .08) / .84) * reelDist).toFixed(1)}px,0,0)`; };

  const RUN = { audit: runAudit, sort: runSort, fid: runFid, reel: runReel };

  const measure = () => { measureSort(); measureReel(); };
  addEventListener('resize', () => { measure(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  measure();

  let raf = 0;
  const frame = () => {
    raf = 0;
    const vh = innerHeight;
    let cur = null;
    chapters.forEach(s => { const r = s.getBoundingClientRect(); if (r.top < vh * .45 && r.bottom > vh * .45) cur = s; });
    setChapter(cur);
    if (reduced) return;
    let moving = false;
    scenes.forEach(s => {
      const st = prog.get(s); st.t = progressOf(s);
      st.p += (st.t - st.p) * .16;
      if (Math.abs(st.t - st.p) < .0005) st.p = st.t; else moving = true;
      RUN[s.dataset.scene](st.p);
    });
    if (moving) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', kick);
  kick();

  if (reduced) {   // final states for every scene
    notes.forEach(li => li.classList.add('is-on'));
    frames.forEach(f => f.classList.add('is-on')); steps.forEach(s => s.classList.add('is-on'));
    const s = $('.sort'); if (s) s.classList.add('is-sorted');
  }
})();
