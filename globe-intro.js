/* Globe intro: plays once per page load, then crossfades to the live crowd
   while the video is still in its hex blur. Any scroll, tap or key skips it. */
(() => {
  const root = document.documentElement;
  const box = document.querySelector('[data-globe-intro]');
  if (!box) return;
  if (!root.classList.contains('is-intro')) { box.remove(); return; }

  const video = box.querySelector('video');
  const HANDOFF = 3.75;          // seconds: start the crossfade inside the hex blur
  const SKIP_EVENTS = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
  let finished = false, started = false;

  const finish = () => {
    if (finished) return;
    finished = true;
    SKIP_EVENTS.forEach(t => removeEventListener(t, finish));
    box.classList.add('is-out');
    root.classList.remove('is-intro');
    setTimeout(() => box.remove(), 900);
  };

  const watch = () => {
    if (finished) return;
    if (video.currentTime >= HANDOFF || video.ended) return finish();
    requestAnimationFrame(watch);
  };

  video.addEventListener('playing', () => { started = true; }, { once: true });
  video.addEventListener('error', finish);
  video.addEventListener('ended', finish);
  SKIP_EVENTS.forEach(t => addEventListener(t, finish, { passive: true }));

  const p = video.play();
  if (p && p.catch) p.catch(finish);
  requestAnimationFrame(watch);
  setTimeout(() => { if (!started) finish(); }, 2500);   // slow network: don't hold the page
  setTimeout(finish, 8000);                              // hard stop
})();
