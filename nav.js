/* Shared site header behaviour (homepage + About). No dependencies.
   - solid background once you scroll; hides on scroll down, returns on scroll up
   - light text over any section marked [data-nav-dark]
   - underlines the link for the section in view (same-page #links)
   - text roll on hover, magnetic "Let's talk" pill */
(() => {
  const header = document.querySelector('.header');
  if (!header) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  const links = [...header.querySelectorAll('.nav a')];
  links.forEach(a => { const t = a.textContent.trim(); a.innerHTML = `<span class="roll" data-text="${t}">${t}</span>`; });

  const targets = links.map(a => {
    const h = a.getAttribute('href') || '';
    return h.startsWith('#') && h.length > 1 ? document.querySelector(h) : null;
  });
  const darks = () => [...document.querySelectorAll('[data-nav-dark]')];

  let lastY = scrollY, ticking = false;
  const update = () => {
    ticking = false;
    const y = scrollY, vh = innerHeight, dy = y - lastY;
    lastY = y;
    header.classList.toggle('is-scrolled', y > 24);
    if (Math.abs(dy) > 2 && y > vh * .6) header.classList.toggle('is-hidden', dy > 0);
    if (y < vh * .6) header.classList.remove('is-hidden');
    const probe = header.offsetHeight / 2;
    header.classList.toggle('on-dark', darks().some(s => { const r = s.getBoundingClientRect(); return r.top <= probe && r.bottom >= probe; }));
    let active = -1;
    targets.forEach((s, i) => { if (!s) return; const r = s.getBoundingClientRect(); if (r.top < vh * .4 && r.bottom > vh * .4) active = i; });
    links.forEach((a, i) => a.classList.toggle('is-active', i === active));
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();

  const pill = header.querySelector('.pill-cta');
  if (pill && finePointer && !reduced) {
    pill.addEventListener('pointermove', e => {
      const r = pill.getBoundingClientRect();
      pill.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px, ${(e.clientY - r.top - r.height / 2) * .25}px)`;
    });
    pill.addEventListener('pointerleave', () => {
      pill.style.transition = 'transform .7s cubic-bezier(.22,1,.36,1), background .3s, color .3s';
      pill.style.transform = '';
      setTimeout(() => { pill.style.transition = ''; }, 700);
    });
  }
})();
