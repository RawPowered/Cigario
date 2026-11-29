'use strict';
/* Cigario Atelier themes: appearance preference only; no inventory mutations or network calls. */
(function (root) {
  const KEY = 'cigario.appearance.theme.v1';
  const THEMES = Object.freeze([
    Object.freeze({ id: 'earth', name: 'Cigario Earth', edition: 'The Original', desc: 'Forest green, warm ivory and burnished bronze.', status: '#101a15', surface: '#1b3223', accent: '#c99a60', light: false }),
    Object.freeze({ id: 'leather-black', name: 'Cigario Leather Black', edition: 'The Private Club', desc: 'Midnight black, black leather, champagne gold and graphite.', status: '#0b0c0c', surface: '#242322', accent: '#c6a574', light: false }),
    Object.freeze({ id: 'marble-white', name: 'Cigario Marble White', edition: 'The Gallery', desc: 'Pure white, cream, brushed luxury gold and carbon-graphite grey.', status: '#f6f3ed', surface: '#ffffff', accent: '#b89358', light: true }),
    Object.freeze({ id: 'tobacco-brown', name: 'Cigario Tobacco Leather Brown', edition: 'The Humidor', desc: 'Espresso, cognac leather, aged cedar and copper.', status: '#201411', surface: '#422b22', accent: '#d09a65', light: false })
  ]);
  const allowed = new Map(THEMES.map(x => [x.id, x]));
  function valid(value) { return allowed.has(value) ? value : 'earth'; }
  function stored() { try { return valid(root.localStorage.getItem(KEY)); } catch (_) { return 'earth'; } }
  let saved = stored(), current = saved;
  function paint(id) {
    current = valid(id);
    root.document.documentElement.dataset.cigarioTheme = current;
    root.document.documentElement.style.colorScheme = allowed.get(current).light ? 'light' : 'dark';
    const meta = root.document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', allowed.get(current).status);
    try { root.CigarioHost?.setTheme(current); } catch (_) { /* Browser preview has no native bridge. */ }
    return current;
  }
  function preview(id) { return paint(id); }
  function apply(id) {
    const next = valid(id);
    // Do not claim that a theme was persisted if storage is unavailable.
    try { root.localStorage.setItem(KEY, next); } catch (_) { paint(saved); return false; }
    saved = next;
    paint(next);
    return true;
  }
  function revert() { return paint(saved); }
  paint(saved); // Runs synchronously in <head>, before first CSS paint.
  root.CigarioThemes = Object.freeze({ list: () => THEMES, saved: () => saved, current: () => current, preview, apply, revert, reset: () => apply('earth'), key: KEY });
})(window);
