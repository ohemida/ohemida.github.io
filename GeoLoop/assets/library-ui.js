// What GeoLoop shows in the Media pool: every country with its flag, outline and facts.
import {currencyLabel, normalize} from '../core.js';
import {locale, t} from '../shared/assets/i18n.js';
import {createPool, poolFacts} from '../shared/assets/pool-ui.js';

const byTitle = (a, b) => a.title.localeCompare(b.title, locale());
const names = (e) => [e.title, ...e.aliases, ...e.cities.flatMap((city) => [city.name, ...city.aliases])].map(normalize);

/** The countries that fit, in order. An exact country name stands alone. */
export function findCountries(countries, {query = '', chip = '', select = '', sort = 'name'} = {}) {
  const wanted = normalize(query);
  const fits = countries.filter((e) => (!chip || e.continent === chip) && (!select || e.region === select) && (!wanted || names(e).some((name) => name.includes(wanted))));
  const exact = wanted ? fits.filter((e) => normalize(e.title) === wanted) : [];
  const value = (e) => (sort === 'area' ? e.stats.areaKm2 : e.stats.population);
  return (exact.length ? exact : fits).sort((a, b) => (sort === 'name' ? 0 : value(b) - value(a)) || byTitle(a, b));
}
/** `countries()`: the whole catalog in the page's language. */
export function createLibrary({countries, esc, fmt}) {
  const options = (list) => [...new Set(list)].sort((a, b) => a.localeCompare(b, locale())).map((name) => [name, name]);
  const people = (e) => fmt(e.stats.population), area = (e) => `${fmt(Math.round(e.stats.areaKm2))} km²`;
  const picture = (src, cls, alt = '') => `<img class="${cls}" loading="lazy" decoding="async" src="${esc(src)}" alt="${alt}">`;
  return createPool({esc, fmt, config: () => ({
    title: t('Every country in the quiz'),
    search: t('Search a country or capital'),
    totals: [[countries().length, t('countries')], [new Set(countries().flatMap((e) => e.capitals)).size, t('capitals')], [new Set(countries().map((e) => e.region)).size, t('regions')], [new Set(countries().map((e) => e.stats.currency)).size, t('currencies')]],
    chips: options(countries().map((e) => e.continent)),
    select: {label: t('Region'), all: t('All regions'), resets: true, options: ({chip}) => options(countries().filter((e) => !chip || e.continent === chip).map((e) => e.region))},
    sorts: [['name', t('A–Z')], ['population', t('Population')], ['area', t('Area')]],
    find: (filter) => findCountries(countries(), filter),
    count: (n) => t(n === 1 ? '1 country' : '{n} countries', {n: fmt(n)}),
    card: (e) => ({id: e.id, title: e.title, picture: picture(e.cover, 'pool-flag') + picture(e.outline, 'pool-outline'), line: e.capital, meta: e.region}),
    details(id) {
      const e = countries().find((x) => x.id === id);
      return {id, title: e.title, label: e.continent, line: e.capitals.join(', '), tags: [e.region], cover: picture(e.cover, 'pool-flag'),
        body: poolFacts([[t('Population'), people(e)], [t('Area'), area(e)], [t('Currency'), esc(currencyLabel(e.stats.currency))]]) +
          `<h3>${t('Country outline')}</h3><div class="pool-shape">${picture(e.outline, 'pool-outline', t('Country outline'))}</div>`};
    },
  })});
}
