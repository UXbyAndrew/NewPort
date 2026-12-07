/* Brief page: reveal panels, and a scripted conversation over the palette:
   each team's cursor moves to the swatch it's talking about, then comments. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('.panel, .txt, .ask, .coda').forEach(el => io.observe(el));

  // left-column journey index follows the beat you're reading
  const stages = [...document.querySelectorAll('.stages li')];
  const beats = [...document.querySelectorAll('[data-stage]')];
  // the handoff meeting shrinks once it's been on screen for a moment
  const cal = null;
  if (cal) new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { setTimeout(() => cal.classList.add('is-done'), reduced ? 0 : 900); o.disconnect(); } }), { threshold: .6 }).observe(cal);
  // slow camera pan on the cropped screenshots
  const wins = [...document.querySelectorAll('.win img')];
  let tick2 = false;
  const onScroll = () => {
    tick2 = false;
    const vh = innerHeight;
    let cur = -1;
    beats.forEach(b => { const r = b.getBoundingClientRect(); if (r.top < vh * .6) cur = stages.findIndex(s => s.dataset.for === b.dataset.stage); });
    stages.forEach((s, i) => { s.classList.toggle('is-on', i === cur); s.classList.toggle('is-done', i < cur); });
    if (reduced) return;
    wins.forEach(img => { const r = img.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
      const c = (r.top + r.height / 2 - vh / 2) / vh; img.style.setProperty('--pan', (c * 6).toFixed(2) + '%'); });
  };
  addEventListener('scroll', () => { if (!tick2) { tick2 = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // one button, four views: tabs that autoplay while on screen and untouched
  const one = document.querySelector('[data-one]');
  if (one) {
    const tabs = [...one.querySelectorAll('.ot')], panes = [...one.querySelectorAll('.sc')];
    const eng = one.querySelector('.sc-e');
    let i = 0, timer = 0, stTimer = 0, vis = false, held = false, touched = false;
    const DUR = 4200;
    const cycleStates = () => { clearInterval(stTimer); let s = 0; eng.dataset.s = 0; if (!reduced) stTimer = setInterval(() => { s = (s + 1) % 5; eng.dataset.s = s; }, DUR / 5.2); };
    const show = (n, focus) => {
      i = n;
      tabs.forEach((t, k) => { const on = k === n; t.classList.toggle('is-on', on); t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
      panes.forEach((p, k) => { p.hidden = k !== n; p.classList.toggle('is-on', k === n); });
      if (focus) tabs[n].focus();
      if (n === 2) cycleStates(); else clearInterval(stTimer);
      schedule();
    };
    const schedule = () => {
      clearTimeout(timer);
      const play = vis && !held && !touched && !reduced;
      one.classList.toggle('is-playing', play);
      const bar = tabs[i].querySelector('.ot__bar'); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
      if (play) timer = setTimeout(() => show((i + 1) % tabs.length), DUR);
    };
    tabs.forEach((t, k) => {
      t.addEventListener('click', () => { touched = true; show(k); });
      t.addEventListener('keydown', e => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { e.preventDefault(); touched = true; show((k + d + tabs.length) % tabs.length, true); }
      });
    });
    one.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { held = true; schedule(); } });
    one.addEventListener('pointerleave', () => { held = false; schedule(); });
    new IntersectionObserver(es => { vis = es[0].intersectionRatio > .5; schedule(); }, { threshold: [0, .5, .8] }).observe(one);
    eng.dataset.s = 0;
    show(0);
  }

  const panel = document.querySelector('[data-talk]');
  if (!panel) return;
  const cur = Object.fromEntries([...panel.querySelectorAll('.cur')].map(c => [c.dataset.who, c]));

  // where each cursor waits when it isn't talking (fractions of the panel)
  const HOME = { disc: [.08, .1], eng: [.86, .12], book: [.07, .84], post: [.84, .86] };
  // the script: who moves where, and what they say (all from the case study)
  const SCRIPT = [
    { who: 'disc', at: [.36, .31], say: 'Primary red: ten steps, tint to shade.' },
    { who: 'eng',  at: [.6, .3],  say: 'Can these ship as tokens?', left: true },
    { who: 'disc', at: [.4, .33], say: 'Seven ramps, all tokenized.' },
    { who: 'book', at: [.16, .36], say: 'Is red still our call to action?' },
    { who: 'disc', at: [.3, .44], say: 'Red drives top‑of‑funnel. Blue carries mid‑funnel decisions.' },
    { who: 'post', at: [.52, .7], say: 'Same structure for the blues?', left: true },
    { who: 'disc', at: [.34, .72], say: 'Every ramp reads the same way.' },
  ];

  const pos = {}; Object.keys(cur).forEach(k => { pos[k] = { x: HOME[k][0], y: HOME[k][1], tx: HOME[k][0], ty: HOME[k][1] }; });
  const place = () => {
    const w = panel.clientWidth, h = panel.clientHeight;
    Object.entries(pos).forEach(([k, p]) => { cur[k].style.transform = `translate(${(p.x * w).toFixed(1)}px, ${(p.y * h).toFixed(1)}px)`; });
  };
  const say = (k, text, left) => {
    Object.values(cur).forEach(c => c.querySelector('q').classList.remove('is-on'));
    const q = cur[k].querySelector('q');
    cur[k].classList.toggle('is-left', !!left);
    q.textContent = text; q.classList.add('is-on');
    Object.entries(cur).forEach(([kk, c]) => c.classList.toggle('is-quiet', kk !== k));
  };

  if (reduced) {   // a single, still moment of the conversation
    const s = SCRIPT[4]; Object.assign(pos[s.who], { x: s.at[0], y: s.at[1] }); place(); say(s.who, s.say, s.left);
    addEventListener('resize', place); return;
  }

  let step = -1, nextAt = 0, running = false, last = 0;
  const advance = now => {
    step = (step + 1) % (SCRIPT.length + 1);
    if (step === SCRIPT.length) {            // pause, everyone goes home, then start over
      Object.keys(pos).forEach(k => { pos[k].tx = HOME[k][0]; pos[k].ty = HOME[k][1]; });
      Object.values(cur).forEach(c => { c.querySelector('q').classList.remove('is-on'); c.classList.remove('is-quiet'); });
      nextAt = now + 2200; return;
    }
    const s = SCRIPT[step];
    // the previous speaker drifts back toward home a little; the new one heads to the swatch
    Object.keys(pos).forEach(k => { if (k !== s.who && k !== 'disc') { pos[k].tx = HOME[k][0]; pos[k].ty = HOME[k][1]; } });
    pos[s.who].tx = s.at[0]; pos[s.who].ty = s.at[1];
    setTimeout(() => say(s.who, s.say, s.left), 700);   // talk once it arrives
    nextAt = now + 700 + 1500 + s.say.length * 38;      // time to read
  };
  const tick = now => {
    if (!running) return;
    const dt = Math.min(64, now - last); last = now;
    if (now >= nextAt) advance(now);
    const k = 1 - Math.pow(1 - .085, dt / 16);
    Object.values(pos).forEach(p => { p.x += (p.tx - p.x) * k; p.y += (p.ty - p.y) * k; });
    place();
    requestAnimationFrame(tick);
  };
  new IntersectionObserver(es => {
    const vis = es[0].isIntersecting;
    if (vis && !running) { running = true; last = performance.now(); nextAt = last + 600; requestAnimationFrame(tick); }
    if (!vis) running = false;
  }, { threshold: .35 }).observe(panel);
  addEventListener('resize', place);
  place();
})();
