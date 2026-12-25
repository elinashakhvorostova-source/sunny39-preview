(() => {
  const format = new Intl.DateTimeFormat(t('ru-RU','en-GB'), {day:'numeric', month:'long',year:'numeric', timeZone:'UTC'});
  const dates = [state.arrival, state.departure].map(day => format.format(new Date(day+'T00:00:00Z')));
  const guests = state.adults + state.children.length;
  document.querySelector('#demo-selection').textContent = dates.join(' – ') + t(' · Гостей — ', ' · Guests — ') + guests;
  for (const card of document.querySelectorAll('[data-room]')) {
    card.hidden = state.room !== 'any' && card.dataset.room !== state.room;
  }
})();
