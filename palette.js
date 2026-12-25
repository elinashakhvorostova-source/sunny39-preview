// Pick a palette before first paint. Only explicit previews carry a parameter.
(() => {
  const tones = { brown: '#30231e', graphite: '#25262a', light: '#ffffff', sage: '#74866a' };
  const key = new URLSearchParams(location.search).get('theme');
  const root = document.documentElement;
  if (Object.hasOwn(tones, key)) {
    root.dataset.theme = key;
    document.querySelector('meta[name="theme-color"]').content = tones[key];
  }
})();
