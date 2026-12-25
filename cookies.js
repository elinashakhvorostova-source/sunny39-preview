// Only the optional map depends on this choice. Booking is requested on its own page.
(() => {
  const panel = document.getElementById('cookie-notice');
  const controls = document.querySelectorAll('[data-cookie-settings]');
  const frame = document.querySelector('[data-map-src]');
  const placeholder = document.querySelector('[data-map-prompt]');
  // The new privacy choices apply only to this browser tab.
  const path = new URL('.',document.currentScript.src).pathname;
  const key = 'sunny-cookie-preference:v2:' + path;
  try { localStorage.removeItem('sunny-cookie-preference:v1:' + path); } catch {}
  let previousFocus;
  let currentChoice = null;
  function storedChoice() {
    try {
      const value = sessionStorage.getItem(key);
      return value==='necessary' || value==='all' ? value : null;
    } catch { return currentChoice; }
  }
  function displayMap(enabled) {
    if (!frame) return;
    if (enabled && !frame.hasAttribute('src')) frame.src = frame.dataset.mapSrc;
    if (!enabled) frame.removeAttribute('src');
    frame.hidden = !enabled;
    placeholder.hidden = enabled;
  }
  function apply(value) {
    currentChoice = value;
    panel.hidden = !!value;
    displayMap(value === 'all');
    panel.querySelectorAll('[data-cookies]').forEach(button => {
      button.setAttribute('aria-pressed',String(button.dataset.cookies === value));
    });
  }
  controls.forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => {
      previousFocus = button;
      panel.hidden = false;
      panel.focus({preventScroll:true});
    });
  });
  panel.addEventListener('click', event => {
    const button = event.target.closest('[data-cookies]');
    if (!button) return;
    const value = button.dataset.cookies;
    try {
      sessionStorage.setItem(key,value);
    } catch { /* Do not block browsing when storage is disabled. */ }
    apply(value);
    previousFocus?.focus({preventScroll:true});
    previousFocus = null;
  });
  placeholder?.querySelector('button').addEventListener('click', () => {
    displayMap(true);
    frame.focus({preventScroll:true});
  });
  window.addEventListener('storage', e => {
    if (e.storageArea===sessionStorage && (e.key===key || !e.key)) apply(storedChoice());
  });
  window.addEventListener('pageshow', e => {
    if (e.persisted) apply(storedChoice());
  });
  apply(storedChoice());
})();
