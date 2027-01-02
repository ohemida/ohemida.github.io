import {t, localize, getLanguage} from '../../assets/i18n.js';
import {LOOP_CATEGORIES, dayKey, completedCount, sessionCategories} from '../../core.js';
import * as LOOP from '../../assets/loop.js';
export const STAT_SERIES = [
  ...(LOOP.STATISTICS?.categories || LOOP_CATEGORIES).map((c, i) => ({
    id: c.id,
    name: c.name,
    color: (LOOP.STATISTICS?.colours || ['#90aacf', '#83b7ae', '#bac791', '#c5a49c', '#aaa5ce', '#cdb48c'])[i],
  })),
  {id: 'total', name: 'Total', color: '#c4a0d0'},
];
const validDay = (value) =>
  typeof value === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  Number.isFinite(Date.parse(value + 'T12:00:00Z')) &&
  new Date(value + 'T12:00:00Z').toISOString().slice(0, 10) === value;
const ordinal = (value) => Math.round(Date.parse(value + 'T12:00:00Z') / 86400000);
const localDay = (value) => {
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? dayKey(date) : null;
};
/** How a round is stored on this device. A Loop that stores it another way says so in STATISTICS of its loop.js, because
 *  the rounds players already have must stay the same rounds. */
const STORED = {
  id: (round) => round.seed,
  quizDay: (round) => String(round.seed || round.number).split(':')[0],
  /** Also remember which categories are finished. */
  finished: false,
  /** Categories that left the rounds: they appear only next to results that have them. */
  former: [],
  ...LOOP.STATISTICS,
};
const keyOf = (round) => round.key || `${round.mode}:${STORED.id(round)}`;
const list = (value) => (Array.isArray(value) ? value : []);
export const gameScore = (game) => list(game.scores).reduce((sum, score) => (Number.isFinite(score) ? sum + score : sum), 0);
function storage(state) {
  if (state.statistics?.version !== 1) state.statistics = {version: 1, rounds: [], activityDays: []};
  state.statistics.rounds = list(state.statistics.rounds).filter(Boolean);
  state.statistics.activityDays = list(state.statistics.activityDays);
  return state.statistics;
}
export function snapshotRound(round, packName = '') {
  const categories = sessionCategories(round);
  if (!categories.some(({id}) => list(round.games[id].scores).some(Number.isFinite))) return null;
  const breakdown = Object.fromEntries(categories.map(({id}) => [id, gameScore(round.games[id])]));
  const quizDay = round.mode === 'daily' ? STORED.quizDay(round) : null;
  return {
    key: keyOf(round),
    mode: round.mode,
    number: round.number,
    date: round.lastPlayedAt || round.createdAt,
    day: validDay(quizDay) ? quizDay : localDay(round.lastPlayedAt || round.createdAt),
    score: Object.values(breakdown).reduce((sum, score) => sum + score, 0),
    complete: completedCount(round) === categories.length,
    breakdown,
    ...(STORED.finished && {finished: categories.filter(({id}) => round.games[id].done).map(({id}) => id)}),
    packName,
    activityDays: list(round.activityDays),
  };
}
export function captureRound(state, round, packName = '') {
  const record = snapshotRound(round, packName);
  if (!record) return;
  const stats = storage(state),
    index = stats.rounds.findIndex((r) => r.key === record.key);
  if (index >= 0) stats.rounds[index] = record;
  else stats.rounds.push(record);
  stats.rounds = stats.rounds.slice(-1000);
}
export function recordActivity(state, round, now = new Date()) {
  const day = dayKey(now),
    stats = storage(state);
  round.lastPlayedAt = now.toISOString();
  round.activityDays = [...new Set([...list(round.activityDays), day])];
  stats.activityDays = [...new Set([...stats.activityDays, day])].sort();
}
export function collectStatistics(state, today = dayKey(), current, dailyResults) {
  const records = new Map();
  for (const item of [
    ...list(state.history),
    ...list(state.statistics?.rounds),
    snapshotRound(state.daily),
    snapshotRound(state.infinity),
    snapshotRound(current),
  ].filter(Boolean)) {
    if (!['daily', 'infinity'].includes(item.mode) || !Number.isFinite(item.score)) continue;
    const day = validDay(item.day)
      ? item.day
      : item.mode === 'daily' && validDay(String(item.number))
        ? String(item.number)
        : localDay(item.date);
    if (!validDay(day)) continue;
    const key = keyOf(item),
      previous = records.get(key);
    records.set(key, {...previous, ...item, key, day, breakdown: item.breakdown || previous?.breakdown || null});
  }
  // The account score wins over stale or unfinished copies on this device.
  if (dailyResults) {
    for (const [key, round] of records) {
      if (round.mode === 'daily' && Number.isFinite(dailyResults[round.day]?.score)) records.delete(key);
    }
    for (const [day, result] of Object.entries(dailyResults)) {
      if (!validDay(day) || !Number.isFinite(result.score)) continue;
      const key = 'daily:' + day;
      records.set(key, {key, mode:'daily', number:day, day, date:day, complete:true,
        score:result.score, breakdown:result.breakdown, finished:Object.keys(result.breakdown || {})});
    }
  }
  const rounds = [...records.values()].sort((a, b) => a.day.localeCompare(b.day));
  const days = [
    ...new Set([
      ...list(state.statistics?.activityDays),
      ...rounds.flatMap((r) => (list(r.activityDays).length ? r.activityDays : [r.day])),
    ]),
  ]
    .filter((d) => validDay(d) && d <= today)
    .sort();
  let bestStreak = 0,
    length = 0,
    previous = null;
  for (const day of days) {
    length = previous !== null && ordinal(day) - ordinal(previous) === 1 ? length + 1 : 1;
    bestStreak = Math.max(bestStreak, length);
    previous = day;
  }
  let currentStreak = 0,
    cursor = ordinal(today);
  const played = new Set(days.map(ordinal));
  if (!played.has(cursor)) cursor--;
  while (played.has(cursor)) {
    currentStreak++;
    cursor--;
  }
  const complete = rounds.filter((r) => r.complete),
    daily = complete.filter((r) => r.mode === 'daily');
  const highestDaily = daily.reduce((best, r) => (!best || r.score > best.score ? r : best), null);
  return {
    rounds,
    days,
    activeDays: days.length,
    currentStreak,
    bestStreak,
    highestDaily,
    completed: complete.length,
    totalPoints: rounds.reduce((sum, r) => sum + r.score, 0),
    average: complete.length ? Math.round(complete.reduce((sum, r) => sum + r.score, 0) / complete.length) : null,
  };
}
export function historySeries(rounds, {mode = 'daily', range = '30', today = dayKey()} = {}) {
  const from = range === 'all' ? -Infinity : ordinal(today) - Number(range) + 1,
    byDay = new Map();
  for (const round of rounds) {
    if (!round.complete || round.mode !== mode || ordinal(round.day) < from || round.day > today) continue;
    const old = byDay.get(round.day);
    if (!old || round.score > old.score) byDay.set(round.day, round);
  }
  return [...byDay.values()].sort((a, b) => a.day.localeCompare(b.day));
}
export function seriesAverage(rows, id) {
  const values = rows.map((r) => (id === 'total' ? r.score : r.breakdown?.[id])).filter(Number.isFinite);
  return values.length ? values.reduce((sum, n) => sum + n, 0) / values.length : null;
}
/** `layout` is what a Loop shows its own way: see statistics-titles.js here and GeoLoop's statistics-layout.js. */
export function createStatistics(ctx) {
  const {esc, fmt, button: btn, layout} = ctx;
  let mode,
    range = '30',
    visible = new Set(STAT_SERIES.map((s) => s.id)),
    averages = new Set(),
    rows = [],
    selected = null;
  const pretty = (day) =>
    new Date(day + 'T12:00:00Z').toLocaleDateString(getLanguage(), {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    });
  const series = () =>
    STAT_SERIES.filter((s) => !STORED.former.includes(s.id) || rows.some((r) => Number.isFinite(value(r, s.id))));
  const value = (row, id) => (id === 'total' ? row.score : row.breakdown?.[id]);
  function chart() {
    const W = 1000,
      H = 365,
      left = 64,
      right = 972,
      top = 25,
      bottom = 304;
    const first = ordinal(rows[0].day),
      last = ordinal(rows.at(-1).day),
      span = Math.max(1, last - first);
    const x = (day) =>
      rows.length === 1 ? (left + right) / 2 : left + ((ordinal(day) - first) / span) * (right - left);
    const values = STAT_SERIES.flatMap((s) => [
      ...(visible.has(s.id) ? rows.map((r) => value(r, s.id)) : []),
      ...(averages.has(s.id) ? [seriesAverage(rows, s.id)] : []),
    ]).filter(Number.isFinite);
    const ceiling =
      visible.has('total') || averages.has('total')
        ? Math.max(100000, Math.ceil(Math.max(0, ...values) / 10000) * 10000)
        : Math.max(10000, Math.ceil(Math.max(0, ...values) / 10000) * 10000);
    const y = (n) => bottom - (n / ceiling) * (bottom - top);
    let drawing = '';
    for (let i = 0; i <= 5; i++) {
      const n = (ceiling * i) / 5;
      drawing += `<line x1="${left}" x2="${right}" y1="${y(n)}" y2="${y(n)}" class="stats-gridline"/><text x="${left - 14}" y="${y(n) + 5}" text-anchor="end" class="stats-axis">${n ? layout.thousands(n) : '0'}</text>`;
    }
    const labels = [
      ...new Set(
        Array.from({length: Math.min(6, rows.length)}, (_, i) =>
          Math.round((i * (rows.length - 1)) / Math.max(1, Math.min(6, rows.length) - 1)),
        ),
      ),
    ];
    for (const index of labels) {
      const r = rows[index];
      drawing += `<text x="${x(r.day)}" y="${bottom + 33}" text-anchor="middle" class="stats-axis">${esc(new Date(r.day + 'T12:00:00Z').toLocaleDateString(getLanguage(), {month: 'short', day: 'numeric', timeZone: 'UTC'}))}</text>`;
    }
    for (const s of STAT_SERIES) {
      if (averages.has(s.id)) {
        const avg = seriesAverage(rows, s.id);
        if (avg !== null)
          drawing += `<line data-stats-average="${s.id}" x1="${left}" x2="${right}" y1="${y(avg)}" y2="${y(avg)}" stroke="${s.color}" stroke-width="1.5" stroke-dasharray="7 6" opacity=".65"/>`;
      }
      if (!visible.has(s.id)) continue;
      const points = rows.filter((r) => Number.isFinite(value(r, s.id)));
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1],
          b = points[i],
          gap = ordinal(b.day) - ordinal(a.day) > 1;
        drawing += `<path data-stats-line="${s.id}" d="M ${x(a.day)} ${y(value(a, s.id))} L ${x(b.day)} ${y(value(b, s.id))}" fill="none" stroke="${s.color}" stroke-width="${s.id === 'total' ? 3 : 2}" ${gap ? 'stroke-dasharray="6 6" opacity=".6"' : ''}/>`;
      }
      for (const r of points)
        drawing += `<circle cx="${x(r.day)}" cy="${y(value(r, s.id))}" r="${s.id === 'total' ? 4 : 3}" fill="${s.color}"/>`;
    }
    drawing += rows
      .map(
        (r, i) =>
          `<rect data-stat-point="${i}" tabindex="0" role="button" aria-label="${t('ui.total.points.show.category.scores', {day: esc(pretty(r.day)), n: fmt(r.score)})}" x="${Math.max(left - 12, x(r.day) - 18)}" y="${top}" width="36" height="${bottom - top}" fill="transparent"/>`,
      )
      .join('');
    return `<div class="stats-chart-scroll"><svg class="score-history-chart" viewBox="0 0 ${W} ${H}" role="group" aria-labelledby="score-chart-title score-chart-desc"><title id="score-chart-title">${layout.chartTitle(mode)}</title><desc id="score-chart-desc">${t('ui.best.completed.round.per.recorded.day')}</desc>${drawing}</svg></div>`;
  }
  function readout(row) {
    return row
      ? `<div class="stats-selected-date"><strong>${esc(pretty(row.day))}</strong><span>${mode === 'daily' ? t('daily') : t('ui.best.infinity.round')}</span></div><div class="stats-selected-scores">${series().map((s) => `<span style="--series-color:${s.color}"><i></i>${esc(localize(s.name))} <strong>${Number.isFinite(value(row, s.id)) ? fmt(value(row, s.id)) : '—'}</strong></span>`).join('')}</div>`
      : '';
  }
  function view() {
    const current = ctx.session?.();
    const stats = collectStatistics(ctx.state(), dayKey(), current, ctx.dailyResults?.());
    mode ??= current?.mode === 'infinity' ? 'infinity' : 'daily';
    rows = historySeries(stats.rounds, {mode, range});
    selected = rows.find((r) => r.day === selected?.day) || rows.at(-1) || null;
    return `<section class="statistics-heading"><div><h1>${t('stats.title')}</h1></div>${ctx.wrappedButton?.() || ''}</section><div class="stats-metrics${layout.wide?.() ? ' ' + layout.wide() : ''}">${layout
      .metrics(stats, pretty)
      .map(
        (m) =>
          `<article><span>${esc(localize(m.label))}</span><strong>${m.value}</strong><small>${esc(localize(m.note))}</small></article>`,
      )
      .join(
        '',
      )}</div><section class="stats-chart-panel" aria-label="${t('stats.score')}"><div class="stats-chart-toolbar"><div><h2>${t('stats.score')}</h2><p>${mode === 'daily' ? t('ui.completed.daily.quizzes') : t('ui.best.completed.infinity.round.per.day')} · ${rows.length === 1 ? t('ui.recorded.day', {count: rows.length}) : t('ui.recorded.days', {count: rows.length})}</p></div><div class="stats-filters"><div class="segmented" role="group" aria-label="${t('ui.statistics.mode')}">${['daily', 'infinity'].map((m) => btn('stats-mode:' + m, m === 'daily' ? 'Daily' : 'Infinity', mode === m ? 'selected' : '', 'aria-pressed="' + (mode === m) + '"')).join('')}</div><label for="stats-range" class="sr-only">${t('stats.range')}</label><select id="stats-range"><option value="7" ${range === '7' ? 'selected' : ''}>${t('stats.range.week')}</option><option value="30" ${range === '30' ? 'selected' : ''}>${t('stats.range.month')}</option><option value="90" ${range === '90' ? 'selected' : ''}>${t('stats.range.quarter')}</option><option value="all" ${range === 'all' ? 'selected' : ''}>${t('stats.history.all')}</option></select></div></div>${
      rows.length
        ? `<div id="stats-readout" class="stats-readout" aria-live="polite">${readout(selected)}</div>${chart()}<div class="stats-chart-key"><span><i class="solid"></i>${t('stats.consecutive')}</span><span><i class="gap"></i>${t('stats.gap')}</span><span><i class="average"></i>${t('stats.range.average')}</span></div><fieldset class="stats-series-controls"><legend class="sr-only">${t('ui.chart.categories.and.averages')}</legend>${series().map((s) => `<div class="stats-series-option" style="--series-color:${s.color}"><label><input type="checkbox" data-stats-series="${s.id}" ${visible.has(s.id) ? 'checked' : ''}>${esc(localize(s.name))}</label><label class="stats-average-label"><input type="checkbox" data-stats-average="${s.id}" ${averages.has(s.id) ? 'checked' : ''}>${t('stats.average')} <span>${seriesAverage(rows, s.id) === null ? '—' : fmt(Math.round(seriesAverage(rows, s.id)))}</span></label></div>`).join('')}</fieldset><details class="stats-data-table"><summary>${t('stats.table')}</summary><div class="stats-table-scroll"><table><caption class="sr-only">${layout.tableTitle(mode)}</caption><thead><tr><th scope="col">${t('stats.date')}</th>${series().map((s) => `<th scope="col">${esc(localize(s.name))}</th>`).join('')}</tr></thead><tbody>${[
            ...rows,
          ]
            .reverse()
            .map(
              (r) =>
                `<tr><th scope="row">${esc(pretty(r.day))}</th>${series().map((s) => `<td>${Number.isFinite(value(r, s.id)) ? fmt(value(r, s.id)) : '—'}</td>`).join('')}</tr>`,
            )
            .join('')}</tbody></table></div></details>`
        : `<div class="stats-empty"><span>◈</span><h3>${stats.rounds.some((r) => r.mode === mode && r.complete) ? t('stats.no.range') : t('stats.no.history')}</h3><p>${stats.rounds.some((r) => r.mode === mode && r.complete) ? t('stats.no.range.note') : t('stats.play.note')}</p>${btn('stats-play:' + mode, mode === 'daily' ? 'Play the daily quiz' : 'Play Infinity', 'btn secondary')}</div>`
    }<p class="stats-source-note">${t('ui.solo.activity.is.saved.on.this')}</p></section>${layout.belowChart?.(stats, mode, pretty) ?? ''}${ctx.achievementsView()}<div class="stats-footer-summary"><span><strong>${fmt(stats.completed)}</strong> ${t('ui.completed.rounds')}</span><span><strong>${stats.average === null ? '—' : fmt(stats.average)}</strong> ${t('ui.average.completed.round')}</span><span><strong>${fmt(stats.totalPoints)}</strong> ${t('ui.recorded.points')}</span></div>${layout.belowTotals?.(current) ?? ''}<details class="stats-archive"><summary>${t('ui.round.archive')} <span>${layout.roundCount(stats.rounds.length)}</span></summary>${
      stats.rounds.length
        ? `<div class="stats-table-scroll"><table><thead><tr><th scope="col">${t('ui.round.3')}</th><th scope="col">${t('stats.date')}</th><th scope="col">${t('ui.status')}</th><th scope="col">${t('ui.score')}</th></tr></thead><tbody>${[
            ...stats.rounds,
          ]
            .reverse()
            .map(
              (r) =>
                `<tr><th scope="row">${r.mode === 'daily' ? t('daily') : t('infinity') + ' ' + esc(r.number ?? '')}${layout.roundNote?.(r) ?? ''}</th><td>${esc(pretty(r.day))}</td><td>${r.complete ? t('ui.complete.3') : t('ui.partially.played')}</td><td>${fmt(r.score)}</td></tr>`,
            )
            .join('')}</tbody></table></div>`
        : '<p>' + t('ui.your.archive.starts.when.you.play') + '</p>'
    }</details>`;
  }
  function afterRender() {
    ctx.app.querySelectorAll('[data-stat-point]').forEach((point) => {
      const show = () => {
        selected = rows[Number(point.dataset.statPoint)];
        const readoutNode = ctx.app.querySelector('#stats-readout');
        if (readoutNode) readoutNode.innerHTML = readout(selected);
      };
      point.addEventListener('pointerenter', show);
      point.addEventListener('focus', show);
      point.addEventListener('click', show);
      point.addEventListener('keydown', (event) => {
        if (['ArrowRight', 'ArrowLeft'].includes(event.key)) {
          event.preventDefault();
          const all = [...ctx.app.querySelectorAll('[data-stat-point]')],
            index = all.indexOf(point);
          all[Math.max(0, Math.min(all.length - 1, index + (event.key === 'ArrowRight' ? 1 : -1)))].focus();
        }
      });
    });
  }
  function action(name) {
    if (name.startsWith('stats-mode:')) {
      mode = name.split(':')[1];
      ctx.render();
      ctx.app.querySelector(`[data-action="${name}"]`)?.focus({preventScroll: true});
      return true;
    }
    if (name.startsWith('stats-play:')) {
      ctx.play(name.split(':')[1]);
      return true;
    }
    return false;
  }
  function change(target) {
    if (target.id === 'stats-range') {
      range = target.value;
      ctx.render();
      ctx.app.querySelector('#stats-range')?.focus({preventScroll: true});
      return true;
    }
    const id = target.dataset.statsSeries || target.dataset.statsAverage;
    if (id) {
      const set = target.dataset.statsAverage ? averages : visible;
      target.checked ? set.add(id) : set.delete(id);
      const selector = target.dataset.statsAverage ? 'data-stats-average' : 'data-stats-series';
      ctx.render();
      ctx.app.querySelector('input[' + selector + '="' + id + '"]')?.focus({preventScroll: true});
      return true;
    }
    return false;
  }
  return {view, afterRender, action, change};
}
