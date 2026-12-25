// One dialog for all four controls. Each picker owns a draft until the guest confirms.
function openPicker(kind, returnToReview = false) {
  const cal = window.SunnyBooking;
  const locale = t('ru-RU', 'en-GB');
  const dates = kind === 'arrival' || kind === 'departure';
  const heading = dates ? t('Даты поездки', 'Stay dates') :
    kind === 'guests' ? t('Гости', 'Guests') : t('Тип номера', 'Room type');
  const title = '<h2 id="modal-title">' + heading + '</h2>';
  const done = '<button type="button" class="btn accent pk-apply" data-apply>' +
    t('Готово', 'Done') + icon('check') + '</button>';
  const mount = html => {
    showModal('picker ' + (dates ? 'picker-calendar' : 'picker-' + kind),
      title + '<div id="booking-picker">' + html + '</div>');
    return document.getElementById('booking-picker');
  };
  const commit = patch => {
    Object.assign(state, patch);
    if ('arrival' in patch || 'adults' in patch) saveTrip();
    updateBooking();
    if (dates || returnToReview) showBookingReview();
    else closeModal();
  };

  if (dates) calendar();
  else if (kind === 'guests') guests();
  else if (kind === 'room') rooms();

  function calendar() {
    const now = cal.today();
    const draft = { arrival: state.arrival || now, departure: state.departure || '' };
    if (draft.arrival < now) draft.arrival = now;
    if (draft.departure <= draft.arrival) draft.departure = '';
    const format = opts => new Intl.DateTimeFormat(locale, { ...opts, timeZone: 'UTC' });
    const dateFormat = format({ day: 'numeric', month: 'short', year: 'numeric' });
    const labelFormat = format({ dateStyle: 'full' });
    const monthFormat = format({ month: 'long', year: 'numeric' });
    const asDate = iso => new Date(iso + 'T00:00:00Z');
    const monthOf = iso => iso.slice(0, 7) + '-01';
    const monthOffset = (first, step) => {
      const date = asDate(first);
      date.setUTCMonth(date.getUTCMonth() + step);
      return date.toISOString().slice(0, 10);
    };
    const pretty = iso => dateFormat.format(asDate(iso)).replace(' г.', '');
    const weekdays = t('Пн Вт Ср Чт Пт Сб Вс', 'Mo Tu We Th Fr Sa Su').split(' ');
    let active = kind;
    const firstAllowed = () => active === 'arrival' ? now : cal.addDays(draft.arrival, 1);
    let month = monthOf(draft[active] || firstAllowed());
    const root = mount(`
      <div class="pk-dates">
        <button type="button" data-part="arrival"><small>${t('Заезд с 14:00', 'Check-in 14:00')}</small><strong></strong></button>
        <button type="button" data-part="departure"><small>${t('Выезд до 12:00', 'Check-out 12:00')}</small><strong></strong></button>
      </div>
      <div class="pk-month">
        <button type="button" class="pk-step" data-shift="-1" aria-label="${t('Предыдущий месяц', 'Previous month')}">${icon('prev')}</button>
        <label class="pk-month-label">
          <strong aria-hidden="true"></strong>${icon('down')}
          <select aria-label="${t('Месяц и год', 'Month and year')}"></select>
        </label>
        <button type="button" class="pk-step" data-shift="1" aria-label="${t('Следующий месяц', 'Next month')}">${icon('next')}</button>
      </div>
      <div class="pk-week" aria-hidden="true">${weekdays.map(d => '<span>' + d + '</span>').join('')}</div>
      <div class="pk-days" role="group"></div>
      <p class="pk-caption" role="status"></p>
      <button class="btn accent pk-apply" type="button" data-accept-dates>
        ${t('Продолжить с этими датами', 'Continue with these dates')} ${icon('next')}
      </button>`);
    const grid = root.querySelector('.pk-days');
    const monthSelect = root.querySelector('select');

    function render(focusDate) {
      const minimum = firstAllowed();
      const minMonth = monthOf(minimum);
      if (month < minMonth) month = minMonth;
      root.querySelectorAll('[data-part]').forEach(button => {
        const key = button.dataset.part;
        button.setAttribute('aria-pressed', String(active === key));
        button.querySelector('strong').textContent = draft[key] ? pretty(draft[key]) : t('Выберите дату', 'Select date');
      });
      root.querySelector('[data-shift="-1"]').disabled = month === minMonth;
      root.querySelector('.pk-month-label strong').textContent = monthFormat.format(asDate(month)).replace(' г.', '');
      // The drop-down shows two years at a time. Arrows also reach later months.
      const firstOption = monthOffset(month, -12) > minMonth ? monthOffset(month, -12) : minMonth;
      monthSelect.innerHTML = Array.from({ length: 25 }, (_, i) => {
        const iso = monthOffset(firstOption, i);
        const label = monthFormat.format(asDate(iso)).replace(' г.', '');
        return `<option value="${iso}" ${iso === month ? 'selected' : ''}>${label[0].toUpperCase() + label.slice(1)}</option>`;
      }).join('');
      const firstIndex = (asDate(month).getUTCDay() + 6) % 7;
      const days = cal.nights(month, monthOffset(month, 1));
      const target = focusDate || (monthOf(draft[active]) === month ? draft[active] : minimum > month ? minimum : month);
      const prompt = active === 'arrival' ? t('Выберите дату заезда', 'Select your check-in date') :
        t('Выберите дату выезда', 'Select your check-out date');
      grid.setAttribute('aria-label', prompt);
      grid.innerHTML = Array.from({ length: days }, (_, i) => {
        const iso = cal.addDays(month, i);
        const start = iso === draft.arrival;
        const end = iso === draft.departure;
        const range = draft.departure && iso >= draft.arrival && iso <= draft.departure;
        const classes = [start && 'pk-start', end && 'pk-end', range && 'pk-range'].filter(Boolean).join(' ');
        return `<div class="${classes}" ${i ? '' : 'style="grid-column:' + (firstIndex + 1) + '"'}>
          <button type="button" data-day="${iso}" tabindex="${iso === target ? 0 : -1}"
            ${iso < minimum ? 'disabled' : ''} ${iso === now ? 'aria-current="date"' : ''}
            aria-pressed="${start || end}" aria-label="${labelFormat.format(asDate(iso))}">${i + 1}</button>
        </div>`;
      }).join('');
      root.querySelector('.pk-caption').textContent = prompt;
      root.querySelector('[data-accept-dates]').hidden = !draft.departure;
      if (focusDate) grid.querySelector('[tabindex="0"]')?.focus({ preventScroll: true });
    }

    monthSelect.onchange = () => { month = monthSelect.value; render(); };
    root.onclick = event => {
      const button = event.target.closest('button');
      if (!button || button.disabled) return;
      const { part, shift, day } = button.dataset;
      if (button.hasAttribute('data-accept-dates') && draft.departure) {
        commit({arrival: draft.arrival, departure: draft.departure});
      } else if (shift) {
        month = monthOffset(month, Number(shift));
        render();
      } else if (part) {
        active = part;
        month = monthOf(draft[active] || firstAllowed());
        render();
      } else if (day && day >= firstAllowed()) {
        if (active === 'departure') {
          commit({ arrival: draft.arrival, departure: day });
          return;
        }
        draft.arrival = day;
        draft.departure = '';
        active = 'departure';
        month = monthOf(firstAllowed());
        render(firstAllowed());
      }
    };
    grid.onkeydown = event => {
      const day = event.target.dataset.day;
      if (!day || event.ctrlKey || event.metaKey || event.altKey) return;
      const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
      let next;
      if (delta[event.key]) next = cal.addDays(day, delta[event.key]);
      else if (event.key === 'PageDown' || event.key === 'PageUp') {
        const first = monthOffset(month, event.key === 'PageUp' ? -1 : 1);
        next = cal.addDays(first, Math.min(Number(day.slice(-2)), cal.nights(first, monthOffset(first, 1))) - 1);
      } else return;
      event.preventDefault();
      if (next < firstAllowed()) next = firstAllowed();
      month = monthOf(next);
      render(next);
    };
    render();
  }

  function guests() {
    let adults = state.adults;
    const children = [...state.children];
    const max = 5;
    const row = (key, label, subtitle, remove, add) => `
      <div class="pk-person">
        <div><strong>${label}</strong><small>${subtitle}</small></div>
        <div class="pk-counter">
          <button class="pk-step" type="button" data-count="${key}" data-inc="-1" aria-label="${remove}">${icon('minus')}</button>
          <output data-value="${key}"></output>
          <button class="pk-step" type="button" data-count="${key}" data-inc="1" aria-label="${add}">${icon('plus')}</button>
        </div>
      </div>`;
    const root = mount(`
      ${row('adults', t('Взрослые', 'Adults'), t('От 18 лет', 'Ages 18+'), t('Убрать взрослого', 'Remove adult'), t('Добавить взрослого', 'Add adult'))}
      ${row('children', t('Дети', 'Children'), t('До 18 лет', 'Ages 0–17'), t('Убрать ребёнка', 'Remove child'), t('Добавить ребёнка', 'Add child'))}
      <div class="pk-ages"></div>
      <div class="pk-hint" aria-live="polite"></div>
      ${done}`);
    const ageName = age => {
      if (age === 0) return t('До 1 года', 'Under 1');
      return age + t(age === 1 ? ' год' : age < 5 ? ' года' : ' лет', age === 1 ? ' year' : ' years');
    };
    function refresh() {
      const total = adults + children.length;
      root.querySelector('[data-value="adults"]').textContent = adults;
      root.querySelector('[data-value="children"]').textContent = children.length;
      root.querySelectorAll('[data-count]').forEach(button => {
        const min = button.dataset.count === 'adults' ? adults <= 1 : !children.length;
        button.disabled = Number(button.dataset.inc) > 0 ? total >= max : min;
      });
      const tips = [];
      if (children.length) tips.push(t('Укажите возраст детей на дату заезда.', 'Enter each child’s age at check-in.'));
      if (state.room === 'studio' && total > 3) tips.push(t('В студии до трёх мест. Выберите двухкомнатные апартаменты.', 'Studios sleep up to three. Choose a two-room apartment.'));
      if (state.room === 'family' && total < 2) tips.push(t('Двухкомнатные апартаменты рассчитаны на 2–5 гостей. Для одного гостя подойдёт студия.', 'Two-room apartments sleep 2–5 guests. A studio is suitable for one.'));
      if (total >= max) tips.push(t('Больше пяти гостей? Подберём несколько номеров по телефону ', 'More than five guests? Call us to arrange multiple rooms at ') +
        '<a href="tel:+74012708989">+7 (4012) 70-89-89</a>.');
      root.querySelector('.pk-hint').innerHTML = tips.map(s => '<p>' + s + '</p>').join('');
      root.querySelector('[data-apply]').disabled = children.includes(null) || total > max;
    }
    function renderAges() {
      root.querySelector('.pk-ages').innerHTML = children.map((current, index) => `
        <label>
          <span>${t('Ребёнок', 'Child')} ${index + 1}</span>
          <span class="pk-age">
            <select data-age="${index}" required>
              <option value="" disabled ${current === null ? 'selected' : ''}>${t('Возраст', 'Age')}</option>
              ${Array.from({ length: 18 }, (_, age) =>
                `<option value="${age}" ${age === current ? 'selected' : ''}>${ageName(age)}</option>`).join('')}
            </select>${icon('down')}
          </span>
        </label>`).join('');
    }
    root.onchange = event => {
      const select = event.target.closest('[data-age]');
      if (!select || select.value === '') return;
      children[Number(select.dataset.age)] = Number(select.value);
      refresh();
    };
    root.onclick = event => {
      const button = event.target.closest('button');
      if (!button || button.disabled) return;
      if (button.hasAttribute('data-apply')) {
        commit({ adults, children });
        return;
      }
      const delta = Number(button.dataset.inc);
      if (delta > 0 && adults + children.length >= max) return;
      if (button.dataset.count === 'adults') adults = Math.max(1, adults + delta);
      else {
        if (delta > 0) children.push(null);
        else children.pop();
        renderAges();
      }
      refresh();
      if (button.dataset.count === 'children' && delta > 0) root.querySelector('.pk-ages label:last-child select')?.focus();
    };
    renderAges();
    refresh();
  }

  function rooms() {
    const options = [
      ['any', t('Любой номер', 'Any room'), t('Все доступные варианты', 'All available options'), 'apt-3'],
      ['studio', t('Студия', 'Studio'), t('29 м² · До 3 гостей', '29 m² · Up to 3 guests'), 'apt-1'],
      ['family', t('Двухкомнатные апартаменты', 'Two-room apartment'), t('44 м² · 2–5 гостей', '44 m² · 2–5 guests'), 'apt-6']
    ];
    const root = mount(`
      <div class="pk-rooms" role="radiogroup" aria-labelledby="modal-title">
        ${options.map(([id, name, details, image]) => `
          <label>
            <input type="radio" name="picked-room" value="${id}" ${state.room === id ? 'checked' : ''}>
            <span class="pk-card">
              <img src="${src('photos/'+image+'-480.webp')}" width="72" height="60" alt="">
              <span><strong>${name}</strong><small>${details}</small></span>
              <span class="pk-mark">${icon('check')}</span>
            </span>
          </label>`).join('')}
      </div>
      <div class="pk-hint" role="status"></div>
      ${done}`);
    const selected = () => root.querySelector('input:checked')?.value || 'any';
    function refresh() {
      const total = state.adults + state.children.length;
      const hint = root.querySelector('.pk-hint');
      if (selected() === 'studio' && total > 3)
        hint.textContent = t('Для вашей компании подойдут двухкомнатные апартаменты.', 'A two-room apartment will fit your group.');
      else if (selected() === 'family' && total < 2)
        hint.textContent = t('Для одного гостя подойдёт студия.', 'Choose a studio for one guest.');
      else hint.textContent = '';
    }
    root.onchange = refresh;
    root.querySelector('[data-apply]').onclick = () => commit({ room: selected() });
    refresh();
  }
}

// The second date completes the range. Keep a visible path to prices, even
// when the guest started in the footer or on a specific apartment card.
function showBookingReview() {
  const format = new Intl.DateTimeFormat(t('ru-RU','en-GB'), {
    day:'numeric', month:'short', year:'numeric', timeZone:'UTC'
  });
  const date = iso => format.format(new Date(iso + 'T00:00:00Z')).replace(' г.', '');
  const count = state.children.length;
  const guests = count
    ? t('Взрослых — ' + state.adults + ', детей — ' + count,
        state.adults + (state.adults === 1 ? ' adult, ' : ' adults, ') + count + (count === 1 ? ' child' : ' children'))
    : adultCountLabel();
  const category = {
    any:t('Любой номер','Any room'),
    studio:t('Студия','Studio'),
    family:t('Двухкомнатные апартаменты','Two-room apartment')
  }[state.room];
  const row = (key, symbol, label, value) => `
    <button class="trip-row" type="button" data-edit-trip="${key}">
      <i class="bubble">${icon(symbol)}</i>
      <span><small>${label}</small><strong>${value}</strong></span>
      ${icon('next')}
    </button>`;
  showModal('picker picker-review', `
    <h2 id="modal-title">${t('Ваша поездка', 'Your stay')}</h2>
    <div id="booking-picker">
      <div class="pk-dates">
        <button type="button" data-edit-trip="arrival"><small>${t('Заезд с 14:00', 'Check-in 14:00')}</small><strong>${date(state.arrival)}</strong></button>
        <button type="button" data-edit-trip="departure"><small>${t('Выезд до 12:00', 'Check-out 12:00')}</small><strong>${date(state.departure)}</strong></button>
      </div>
      ${row('guests','people',t('Гости','Guests'), guests)}
      ${row('room','bed',t('Тип номера','Room type'), category)}
      <button type="button" class="btn accent pk-apply" data-show-rooms>
        ${icon('search')}${t('Посмотреть номера','View rooms')}
      </button>
    </div>`);
}
