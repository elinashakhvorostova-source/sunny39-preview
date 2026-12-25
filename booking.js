(function (root) {
  'use strict';

  const dayMs = 86400000;
  const localDate = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Kaliningrad', year: 'numeric', month: '2-digit', day: '2-digit'
  });
  const names = {
    ru: { any: 'Любой номер', studio: 'Студия', family: 'Двухкомнатные апартаменты' },
    en: { any: 'Any room', studio: 'Studio', family: 'Two-room apartment' }
  };

  function today() {
    const date = {};
    for (const part of localDate.formatToParts(new Date())) date[part.type] = part.value;
    return date.year + '-' + date.month + '-' + date.day;
  }

  // Calendar dates use UTC midnight for arithmetic, regardless of the visitor's time zone.
  function midnight(iso) {
    const ms = Date.parse(iso + 'T00:00:00Z');
    return Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 10) === iso ? ms : NaN;
  }

  function addDays(iso, days) {
    const ms = midnight(iso) + Number(days) * dayMs;
    return Number.isFinite(ms) ? new Date(ms).toISOString().slice(0, 10) : '';
  }

  function nights(arrival, departure) {
    return (midnight(departure) - midnight(arrival)) / dayMs;
  }

  root.SunnyBooking = { today, addDays, nights };
})(window);
