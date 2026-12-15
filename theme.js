/* Light / dark theme. Load in <head>, before the stylesheets paint, so the page never flashes the wrong theme.
   - a saved choice wins; otherwise the page follows the system setting (and keeps following it live)
   - any [data-theme-toggle] button flips it and remembers the choice
   - pages can listen for the "themechange" event (the homepage crowd redraws its people) */
(() => {
  const root = document.documentElement;
  const KEY = 'uxba-theme';
  const sys = matchMedia('(prefers-color-scheme: dark)');
  const saved = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const current = () => saved() || (sys.matches ? 'dark' : 'light');

  const sync = theme => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      if (!meta.dataset.light) meta.dataset.light = meta.content;
      meta.content = theme === 'dark' ? '#0d0d0f' : meta.dataset.light;
    }
    document.querySelectorAll('[data-theme-toggle]').forEach(b => b.setAttribute('aria-pressed', String(theme === 'dark')));
  };

  const apply = (theme, animate) => {
    if (root.dataset.theme === theme) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (animate && !reduced) {                     // one soft crossfade of the colours, then the page's own transitions return
      root.classList.add('theme-fade');
      clearTimeout(apply.t); apply.t = setTimeout(() => root.classList.remove('theme-fade'), 600);
    }
    root.dataset.theme = theme;
    sync(theme);
    dispatchEvent(new CustomEvent('themechange', { detail: { theme } }));
  };

  apply(current(), false);
  sys.addEventListener('change', () => { if (!saved()) apply(current(), true); });

  const wire = () => {
    sync(root.dataset.theme);                      // meta tag + button state, now that the DOM exists
    document.querySelectorAll('[data-theme-toggle]').forEach(b => b.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(KEY, next); } catch (e) { /* storage blocked: still switch for this page */ }
      apply(next, true);
    }));
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
})();
