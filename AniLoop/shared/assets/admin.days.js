// The players table and the Daily calendar of the admin page. All five Loops share this file.
const DAY = 86_400_000;
const shift = (day, n) => new Date(Date.parse(day) + n * DAY).toISOString().slice(0, 10);
const utcToday = () => new Date().toISOString().slice(0, 10);
const words = (day, options) => new Date(day + 'T12:00Z').toLocaleDateString('en-GB', {timeZone: 'UTC', ...options});
const longDay = (day) => words(day, {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'});
const short = (n) => (n >= 1000 ? (n / 1000).toLocaleString('en-US', {maximumFractionDigits: 1}) + 'k' : String(n));

/** `names`: () => category names by id. `onChange`: (player) => draw the player's row again. */
export function createDayTools({request, node, btn, fmt, names, onChange}) {
  /** The last seven days, today on the right. */
  function week(player) {
    const today = utcToday(), done = new Set(player.week), strip = node('span', null, 'week-strip');
    const days = Array.from({length: 7}, (_, i) => shift(today, i - 6));
    for (const day of days) {
      const mark = node('i', null, (done.has(day) ? 'on' : '') + (day === today ? ' today' : ''));
      mark.title = `${words(day, {weekday: 'short', day: 'numeric', month: 'short'})}: ${done.has(day) ? 'counts' : day === today ? 'open' : 'missed'}`;
      strip.append(mark);
    }
    strip.setAttribute('role', 'img');
    strip.setAttribute('aria-label', `${days.filter((day) => done.has(day)).length} of the last 7 days`);
    return strip;
  }

  // Who is listed. Works on the players already loaded.
  const FILTERS = {
    all: ['All', () => true],
    today: ['Played today', (p) => p.playedToday],
    risk: ['Streak open today', (p) => p.streak > 0 && !p.playedToday],
    admins: ['Admins', (p) => p.role === 'admin'],
  };
  let filter = 'all';
  function filterBar(players, redraw) {
    const bar = node('div', null, 'player-filters');
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Show players');
    for (const [key, [label, matches]] of Object.entries(FILTERS)) {
      const chip = node('button', `${label} ${fmt(players.filter(matches).length)}`, 'player-filter');
      chip.type = 'button';
      chip.setAttribute('aria-pressed', String(filter === key));
      chip.addEventListener('click', () => {
        filter = key;
        redraw();
        document.querySelector('.player-filter[aria-pressed="true"]')?.focus();
      });
      bar.append(chip);
    }
    return bar;
  }
  const filtered = (players) => players.filter(FILTERS[filter][1]);

  /** A category with its questions: the right answer, every guess as a right/wrong button, and the points. */
  function guessBlock(category, marks, add, update) {
    const block = node('div', null, 'guess-block');
    block.append(node('strong', names()[category.id] || category.name));
    category.questions.forEach((question, index) => {
      const row = node('div', null, 'guess-row'), said = node('div', null, 'guess-list'), ticks = marks[index], {items, one} = question;
      const field = node('label', 'Points'), input = node('input');
      Object.assign(input, {type: 'number', min: '0', max: String(category.maxima[index]), step: String(category.step || 1), required: true, value: category.scores[index]});
      input.setAttribute('aria-label', `Points of question ${index + 1}`);
      input.addEventListener('input', update);
      field.append(input);
      add(input);
      const pays = (n) => (ticks[n] ? (items[n].ok ? items[n].points : items[n].worth) : 0);
      const chips = items.map((item, n) => {
        const chip = node('button', null, 'guess');
        chip.type = 'button';
        chip.addEventListener('click', () => {
          const before = pays(n);
          if (one) ticks.fill(false, 0, n).fill(false, n + 1);
          ticks[n] = !ticks[n];
          input.value = one ? pays(n) : Math.max(0, Math.min(Number(input.max), (input.valueAsNumber || 0) + pays(n) - before));
          draw();
          update();
        });
        said.append(chip);
        return chip;
      });
      const draw = () => chips.forEach((chip, n) => {
        const {label, said: value, worth} = items[n], text = value === null ? (ticks[n] ? 'Right' : 'Wrong') : value || 'No answer';
        const words = node('span', text);
        if (label) words.prepend(node('small', label));
        chip.replaceChildren(node('b', ticks[n] ? '✓' : '✕'), words);
        chip.setAttribute('aria-pressed', String(ticks[n]));
        chip.setAttribute('aria-label', `${label ? label + ': ' : ''}${text}, counts as right`);
        chip.title = ticks[n] ? 'Counts as right. Click to mark it wrong.' : `Counts as wrong. Click to mark it right (${fmt(worth)} points).`;
      });
      draw();
      said.classList.toggle('pairs', !one);
      const main = node('div', null, 'guess-main');
      // With several parts every button already names its right answer.
      if (one) main.append(node('p', 'Answer: ' + question.answer, 'guess-answer'));
      main.append(said);
      row.append(node('span', category.questions.length > 1 ? 'Q' + (index + 1) : '', 'guess-number'), main, field);
      block.append(row);
    });
    return block;
  }

  function scoreForm(player, result, feedback, onSaved) {
    const form = node('form', null, 'daily-score-form'),
      inputs = [],
      total = node('strong');
    const sum = () =>
      inputs.reduce((a, {input}) => a + (Number.isSafeInteger(input.valueAsNumber) ? input.valueAsNumber : 0), 0);
    const update = () => (total.textContent = `Total ${fmt(sum())} (was ${fmt(result.score)})`);
    const marks = {};
    for (const category of result.categories) {
      if (category.questions) {
        marks[category.id] = category.questions.map((q) => q.items.map((item) => item.ok));
        form.append(guessBlock(category, marks[category.id], (input) => inputs.push({category, input}), update));
        continue;
      }
      const row = node('div', null, 'daily-score-row');
      row.append(node('span', names()[category.id] || category.name, 'daily-score-name'));
      const values = category.scores || [category.total];
      values.forEach((value, index) => {
        const field = node('label', category.scores ? (values.length > 1 ? 'Q' + (index + 1) : 'Points') : 'Total');
        const input = node('input');
        input.type = 'number';
        input.min = '0';
        input.max = String(category.scores ? category.maxima[index] : category.max);
        input.step = String(category.step || 1);
        input.required = true;
        input.value = value;
        input.addEventListener('input', update);
        field.append(input);
        // One click gives full points for a question that was judged wrong.
        if (category.scores) field.append(btn('Full', () => ((input.value = input.max), update()), 'ghost mini'));
        row.append(field);
        inputs.push({category, input});
      });
      form.append(row);
    }
    const save = node('button', 'Save Daily score', 'btn');
    save.type = 'submit';
    const actions = node('div', null, 'row');
    actions.append(total, save);
    form.append(actions);
    update();
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const scores = {};
      for (const {category, input} of inputs) {
        const n = input.valueAsNumber;
        if (category.scores) (scores[category.id] ||= []).push(n);
        else scores[category.id] = n;
      }
      if (
        !confirm(`Change ${player.username}’s Daily score on ${result.day} from ${fmt(result.score)} to ${fmt(sum())}?`)
      )
        return;
      save.disabled = true;
      try {
        const saved = await request('/api/admin/action', {
          action: 'set-daily-score',
          userId: player.id,
          day: result.day,
          scores,
          marks: result.guesses ? marks : undefined,
        });
        const changed = saved.guesses ? `${saved.guesses} ${saved.guesses === 1 ? 'guess' : 'guesses'} changed. ` : '';
        await onSaved(saved, `Saved. ${changed}${result.day} is now ${fmt(saved.score)} points (was ${fmt(saved.previous)}).`);
      } catch (error) {
        feedback.textContent = error.message;
      } finally {
        save.disabled = false;
      }
    });
    return form;
  }

  // The month and the opened day stay when the page draws the player again.
  const places = new Map();
  /** Every past Daily of a player: tick it for the streak, open its points. `onDays`: (days) => after a change. */
  function calendar(player, onDays) {
    const place = places.get(player.id) || {month: utcToday().slice(0, 7), open: null};
    places.set(player.id, place);
    const box = node('div', null, 'day-editor'), grid = node('div', null, 'day-grid'), side = node('div', null, 'day-side');
    const title = node('strong', '', 'day-month'), feedback = node('p', 'Loading Dailies…', 'muted small day-feedback');
    feedback.setAttribute('role', 'status');
    const move = (n) => {
      const [year, month] = place.month.split('-').map(Number);
      place.month = new Date(Date.UTC(year, month - 1 + n, 1)).toISOString().slice(0, 7);
      draw();
    };
    const back = btn('←', () => move(-1), 'ghost mini'), next = btn('→', () => move(1), 'ghost mini');
    back.setAttribute('aria-label', 'Previous month');
    next.setAttribute('aria-label', 'Next month');
    const head = node('div', null, 'day-head'), main = node('div', null, 'day-main');
    head.append(back, title, next);
    main.append(head, grid, feedback);
    box.append(main, side);
    let days = null, busy = false;

    async function tick(day, done) {
      if (busy) return;
      busy = true;
      feedback.textContent = 'Saving…';
      try {
        const {ok, ...saved} = await request('/api/admin/action', {action: 'set-day', userId: player.id, day, done});
        take({...days, ...saved});
        if (done && day < days.today && !Object.hasOwn(days.scores, day)) await open(day);
        feedback.textContent = `${words(day, {day: 'numeric', month: 'long'})} ${done ? 'counts' : 'no longer counts'}. The streak is now ${fmt(days.current)}.`;
      } catch (error) {
        feedback.textContent = error.message;
      } finally {
        busy = false;
        draw();
        grid.querySelector(`[data-day="${day}"]`)?.focus();
      }
    }
    function take(result) {
      days = result;
      Object.assign(player, {streak: days.current, playedToday: days.playedToday, week: (days.week || []).filter((day) => day > shift(days.today, -7))});
      onChange(player);
      onDays(days);
    }
    function draw() {
      title.textContent = words(place.month + '-01', {month: 'long', year: 'numeric'});
      const today = days.today, done = new Set(days.done), frozen = new Set(days.frozen);
      next.disabled = place.month >= today.slice(0, 7);
      grid.replaceChildren(...['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((name) => node('span', name, 'day-name')));
      const first = place.month + '-01', gap = (new Date(first + 'T12:00Z').getUTCDay() + 6) % 7;
      for (let i = 0; i < gap; i++) grid.append(node('span'));
      for (let day = first; day.startsWith(place.month); day = shift(day, 1)) {
        const counts = done.has(day), cell = node('div', null, 'day-cell' + (counts ? ' on' : '') + (day === today ? ' today' : '') + (day === place.open ? ' open' : ''));
        const box = node('button', null, 'day-tick');
        box.type = 'button';
        box.dataset.day = day;
        box.disabled = day > today;
        box.setAttribute('role', 'checkbox');
        box.setAttribute('aria-checked', String(counts));
        box.setAttribute('aria-label', longDay(day) + ' counts for the streak');
        box.append(node('small', String(Number(day.slice(8)))), node('b', counts ? '✓' : day === today ? '◇' : '·'));
        box.addEventListener('click', () => tick(day, !counts));
        cell.append(box);
        // Below the tick: the points of a played day, or that a freeze covered it.
        if (Object.hasOwn(days.scores, day)) {
          const score = node('button', short(days.scores[day]), 'day-score');
          score.title = fmt(days.scores[day]);
          score.type = 'button';
          score.setAttribute('aria-label', `Edit the points of ${longDay(day)}: ${fmt(days.scores[day])}`);
          score.addEventListener('click', () => open(day));
          cell.append(score);
        } else if (day < today) {
          const edit = node('button', frozen.has(day) ? '❄ + pts' : '+ pts', 'day-score');
          edit.type = 'button';
          edit.setAttribute('aria-label', `Enter the points for ${longDay(day)}`);
          edit.addEventListener('click', () => open(day));
          cell.append(edit);
        } else cell.append(node('small', frozen.has(day) ? 'freeze' : '', 'day-note'));
        grid.append(cell);
      }
    }
    const hint = () => side.replaceChildren(node('p', 'Click a day to tick or untick it. Click its points to see every guess and mark it right or wrong. Use + pts to restore a missing score, including on a frozen day. Shards stay as they are.', 'muted small'));
    async function open(day, message = '') {
      place.open = day;
      draw();
      const note = node('p', 'Loading…', 'muted small'), top = node('div', null, 'day-side-head');
      note.setAttribute('role', 'status');
      top.append(node('strong', longDay(day)), btn('Close', () => {
        place.open = null;
        draw();
        hint();
      }, 'ghost mini'));
      side.replaceChildren(top, note);
      try {
        const result = await request('/api/admin/action', {action: 'read-daily-score', userId: player.id, day});
        if (place.open !== day) return;
        note.textContent = message;
        const form = scoreForm(player, result, note, async (saved, text) => {
          // A day that was filled in is a played day from now on.
          if (result.open) take(await request('/api/admin/action', {action: 'read-days', userId: player.id}));
          else days.scores[day] = saved.score;
          draw();
          await open(day, text);
        });
        if (result.guesses) side.replaceChildren(top, form, note);
        else side.replaceChildren(top, node('p', result.open ? 'No finished Daily is saved for this day. Mark what was right, then save it.' : 'The guesses of this Daily were not kept. You can still mark whole questions right or wrong.', 'muted small'), form, note);
      } catch (error) {
        note.textContent = error.message;
      }
    }
    hint();
    title.textContent = words(place.month + '-01', {month: 'long', year: 'numeric'});
    back.disabled = next.disabled = true;
    request('/api/admin/action', {action: 'read-days', userId: player.id})
      .then((result) => {
        back.disabled = false;
        feedback.textContent = '';
        take(result);
        draw();
        if (place.open) open(place.open);
      })
      .catch((error) => (feedback.textContent = error.message));
    return box;
  }
  return {week, filterBar, filtered, calendar};
}
