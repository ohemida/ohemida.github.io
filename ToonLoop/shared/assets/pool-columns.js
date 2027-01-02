// The browser's copy of the pool, stored by column: every field name once instead of once per title, and equal
// fields next to each other. The same data, but a fifth to a quarter smaller after gzip.
// fromColumns(toColumns(rows)) returns exactly the rows (tests/pool_columns.test.js).
const isObject = (value) => !!value && typeof value === 'object' && !Array.isArray(value);
const isRows = (value) => Array.isArray(value) && value.length > 0 && value.every(isObject);

function packValues(values) {
  if (values.every(isObject)) return {object: toColumns(values)};
  if (values.some(isRows) && values.every((value) => isRows(value) || (Array.isArray(value) && !value.length)))
    return {lengths: values.map((value) => value.length), rows: toColumns(values.flat())};
  return {values};
}
function unpackValues({object, lengths, rows, values}) {
  if (object) return fromColumns(object);
  if (!lengths) return values;
  const all = fromColumns(rows);
  let start = 0;
  return lengths.map((length) => all.slice(start, (start += length)));
}

export function toColumns(rows) {
  const names = [...new Set(rows.flatMap(Object.keys))];
  return {
    size: rows.length,
    columns: names.map((name) => {
      const has = rows.map((row) => Object.hasOwn(row, name));
      // Most names are also the first entry of their own list of names: 0 stands for that one.
      const values = rows.filter((row, i) => has[i]).map((row) =>
        name === 'aliases' && Array.isArray(row.aliases) && row.aliases[0] && row.aliases[0] === (row.title ?? row.name) ? [0, ...row.aliases.slice(1)] : row[name]);
      return {name, ...(has.includes(false) && {has: has.map(Number).join('')}), ...packValues(values)};
    }),
  };
}
export function fromColumns({size, columns}) {
  const rows = Array.from({length: size}, () => ({}));
  for (const {name, has, ...packed} of columns) {
    const values = unpackValues(packed);
    let next = 0;
    for (let i = 0; i < size; i++) if (!has || has[i] === '1') rows[i][name] = values[next++];
  }
  for (const row of rows) if (row.aliases?.[0] === 0) row.aliases[0] = row.title ?? row.name;
  return rows;
}
