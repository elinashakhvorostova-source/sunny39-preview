// Only the optional map depends on this choice. Booking is requested on its own page.
(() => {
  const panel = document.getElementById('cookie-notice');
  // Keep the text in sync across the existing GitHub Pages documents.
  const english = document.documentElement.lang === 'en';
  const notice = panel.querySelector('.cookie-copy span');
  const policy = panel.querySelector('.cookie-copy a');
  const agree = panel.querySelector('[data-cookies="all"]');
  if (notice && policy && agree) {
    notice.textContent = english
      ? 'This website uses cookies to make your visit as convenient as possible. By staying on the site, you'
      : 'Сайт использует cookie-файлы, чтобы сделать ваше пребывание на нём максимально удобным. Оставаясь на сайте, вы даёте своё';
    policy.textContent = english ? 'agree to the use of cookies' : 'согласие на использование cookie-файлов';
    policy.parentElement.replaceChildren(notice, ' ', policy, '.');
    agree.textContent = english ? 'I agree' : 'Соглашаюсь';
  }
  const choices = document.querySelector('.page-cookies .document-grid p[data-en^="Essential only"]');
  if (choices) {
    choices.textContent = choices.textContent
      .replace('«Принять все» разрешает загрузку карты', 'Если нажать «Соглашаюсь», карта будет загружаться автоматически')
      .replace('Accept all allows automatic loading', 'Selecting “I agree” allows automatic loading');
  }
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
