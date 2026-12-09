/* Diagnostics for the homepage intro. Loads only with ?diag in the URL.
   Records frame timing, html class changes and errors, then shows a report. */
(() => {
  const D = window.__diag || (window.__diag = { err: [], t0: performance.now() });
  const root = document.documentElement;
  const ms = () => Math.round(performance.now() - D.t0);
  const frames = [];
  let last = 0;
  const tick = t => { if (last) frames.push([ms(), t - last]); last = t; if (performance.now() - D.t0 < 6000) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);

  const classes = [[ms(), root.className]];
  new MutationObserver(() => classes.push([ms(), root.className])).observe(root, { attributes: true, attributeFilter: ['class'] });
  const seen = { introAtStart: null, introCanvas: null };
  const inspect = () => {
    const box = document.querySelector('[data-globe-intro]');
    const cv = box && box.querySelector('canvas');
    seen.introAtStart = !!box;
    seen.introDisplay = box ? getComputedStyle(box).display : '-';
    setTimeout(() => { if (cv) seen.introCanvas = cv.width + '×' + cv.height; }, 300);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inspect); else inspect();

  const gpu = () => {
    try {
      const c = document.createElement('canvas'), g = c.getContext('webgl') || c.getContext('experimental-webgl');
      if (!g) return 'no WebGL';
      const x = g.getExtension('WEBGL_debug_renderer_info');
      return x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER);
    } catch (e) { return 'error: ' + e.message; }
  };
  const mq = q => matchMedia(q).matches ? 'yes' : 'no';

  setTimeout(() => {
    const intro = frames.filter(f => f[0] < 4200).map(f => f[1]);
    const avg = intro.length ? intro.reduce((a, b) => a + b, 0) / intro.length : 0;
    const rows = [
      ['Browser', navigator.userAgent],
      ['Reduced motion', mq('(prefers-reduced-motion: reduce)')],
      ['Reduced transparency', mq('(prefers-reduced-transparency: reduce)')],
      ['Low data / save-data', (navigator.connection && navigator.connection.saveData) ? 'yes' : 'no'],
      ['Window', innerWidth + '×' + innerHeight + ' at ' + devicePixelRatio + 'x, zoom ' + Math.round(outerWidth / innerWidth * 100) + '%'],
      ['Screen', screen.width + '×' + screen.height + ', ' + (screen.colorDepth || '?') + '-bit'],
      ['GPU', gpu()],
      ['Intro element', seen.introAtStart + ' (display ' + (seen.introDisplay || '?') + '), canvas ' + (seen.introCanvas || 'none')],
      ['Frames in first 4.2 s', intro.length + ', avg ' + avg.toFixed(1) + ' ms (' + (avg ? Math.round(1000 / avg) : 0) + ' fps), worst ' + Math.round(Math.max(0, ...intro)) + ' ms'],
      ['Class changes', classes.map(c => c[0] + 'ms: ' + (c[1] || '(none)')).join('\n')],
      ['Errors', D.err.length ? D.err.join('\n') : 'none'],
    ];
    const panel = document.createElement('div');
    panel.setAttribute('style', 'position:fixed;inset:auto 12px 12px 12px;max-height:80vh;overflow:auto;z-index:99999;background:#fff;color:#111;border:2px solid #111;border-radius:10px;padding:14px 16px;font:12px/1.45 ui-monospace,Menlo,monospace;white-space:pre-wrap;box-shadow:0 10px 40px rgba(0,0,0,.25)');
    panel.textContent = 'INTRO DIAGNOSTICS (screenshot this)\n\n' + rows.map(r => r[0] + ':\n  ' + String(r[1]).replace(/\n/g, '\n  ')).join('\n');
    document.body.appendChild(panel);
  }, 6000);
})();
