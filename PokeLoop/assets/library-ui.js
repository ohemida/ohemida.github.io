// What PokeLoop shows in the Media pool: every Pokémon with its picture and the facts the questions use.
import {STATS, normalize} from '../core.js';
import {statChart, statTop} from './stat-chart.js';
import {locale, t} from '../shared/assets/i18n.js';
import {createPool} from '../shared/assets/pool-ui.js';
import {artwork} from './artwork.js';

export const statTotal = (p) => STATS.reduce((sum, [key]) => sum + p.stats[key], 0);

/** The entries that fit, in order. Names count in both languages; an exact name or number stands alone. */
export function findPokemon(pokemon, {query = '', chip: generation = '', select: type = '', sort = 'id'} = {}, shown = (name) => name) {
  const wanted = normalize(query), number = /^#?\d+$/.test(query.trim()) ? Number(query.trim().replace('#', '')) : 0;
  const terms = (p) => [shown(p.name), p.name, ...p.aliases].map(normalize);
  const fits = pokemon.filter((p) => (!generation || p.generation === Number(generation)) && (!type || p.types.includes(type)) &&
    (!wanted || (number ? p.id === number : terms(p).some((term) => term.includes(wanted)))));
  const exact = wanted && !number ? fits.filter((p) => terms(p).includes(wanted)) : [];
  const value = sort === 'total' ? statTotal : (p) => p[sort];
  return (exact.length ? exact : fits).sort((a, b) => (sort === 'name' ? shown(a.name).localeCompare(shown(b.name), locale()) : sort === 'id' ? a.id - b.id : value(b) - value(a) || a.id - b.id));
}

export function createLibrary({pokemon, esc, fmt}) {
  const byId = (id) => pokemon().find((p) => p.id === Number(id)), number = (p) => '#' + String(p.id).padStart(4, '0');
  const generation = (n) => t('Generation {n}', {n}), size = (p) => `${fmt(p.heightM)} m · ${fmt(p.weightKg)} kg`;
  const picture = (p, width = 238) => `<img loading="lazy" decoding="async" width="238" height="238" src="${esc(artwork(p.id, {w: width}))}" alt="">`;
  const types = (p) => p.types.map((type) => t(type));
  function family(p) {
    const first = (x) => (x.evolvesFrom && byId(x.evolvesFrom) ? first(byId(x.evolvesFrom)) : x), all = (x) => [x, ...x.evolvesTo.map(byId).filter(Boolean).flatMap(all)], line = all(first(p));
    return line.length < 2 ? `<p>${t('Never evolves')}</p>` : `<div class="pool-characters">${line.map((x) =>
      `<button type="button" class="pool-relative" data-pool-open="${x.id}"${x === p ? ' aria-current="true"' : ''}>${picture(x)}<span>${esc(t(x.name))}</span></button>`).join('')}</div>`;
  }
  return createPool({esc, fmt, config: () => ({
    title: t('Every Pokémon in the quiz'),
    search: t('Search a name or number'),
    totals: [[pokemon().length, 'Pokémon'], [new Set(pokemon().map((p) => p.generation)).size, t('generations')], [new Set(pokemon().flatMap((p) => p.types)).size, t('types')], [pokemon().filter((p) => !p.evolvesFrom && p.evolvesTo.length).length, t('evolution lines')]],
    chips: [...new Set(pokemon().map((p) => p.generation))].map((n) => [String(n), t('Gen {n}', {n})]),
    select: {label: t('Type'), all: t('All types'), options: () => [...new Set(pokemon().flatMap((p) => p.types))].map((type) => [type, t(type)]).sort((a, b) => a[1].localeCompare(b[1], locale()))},
    sorts: [['id', t('Number')], ['name', t('A–Z')], ['total', t('Stat total')], ['heightM', t('Height')], ['weightKg', t('Weight')]],
    find: (filter) => findPokemon(pokemon(), filter, t),
    count: (n) => `${fmt(n)} Pokémon`,
    card: (p) => ({id: p.id, title: t(p.name), picture: picture(p), badge: number(p), line: `${generation(p.generation)} · ${types(p).join(' / ')}`, meta: size(p)}),
    details(id) {
      const p = byId(id);
      return {id: p.id, title: t(p.name), label: number(p), line: `${generation(p.generation)} · ${size(p)}`, tags: types(p), cover: picture(p, 400),
        body: `<h3>${t('Evolution')}</h3>${family(p)}<h3>${t('Stats')}</h3><div class="poke-stage" data-stage="stats"><div><dl class="poke-stats">${STATS.map(([key, label]) => `<div data-stat="${key}"><dt>${t(label)}</dt><dd>${p.stats[key]}</dd><i aria-hidden="true" style="--value:${Math.max(2, (p.stats[key] / statTop(p.stats)) * 100).toFixed(1)}%"></i></div>`).join('')}</dl></div>${statChart(p.stats)}</div>`};
    },
  })});
}
