// One command for the five sibling repos (../AniLoop, ../GameLoop, ../ToonLoop, ../GeoLoop, ../PokeLoop).
//   node scripts/loops.mjs check          names every shared file that is no longer the same
//   node scripts/loops.mjs sync GeoLoop   copies GeoLoop's version of those files to the Loops that share them
//   node scripts/loops.mjs test           stamps the assets and runs every test, all five at once
//   node scripts/loops.mjs learn          adds files that are the same in several Loops to shared-files.json and forgets the ones that are gone
import {execFile} from 'node:child_process';
import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {promisify} from 'node:util';

const run = promisify(execFile), here = dirname(fileURLToPath(import.meta.url)), root = join(here, '../..');
const LOOPS = (await import('../../AniLoop/shared/assets/loops.js')).LOOPS.map(({name}) => name), LIST = join(here, 'shared-files.json');
// Git may store line ends differently on each computer, so they do not count as a difference.
const read = (loop, file) => (existsSync(join(root, loop, file)) ? readFileSync(join(root, loop, file), 'utf8').replaceAll('\r\n', '\n') : null);
/** {"assets/shared.css": ["AniLoop", …]}: which Loops must hold the same file. */
const shared = () => JSON.parse(readFileSync(LIST, 'utf8'));
const different = () => Object.entries(shared()).filter(([file, loops]) => new Set(loops.map((loop) => read(loop, file))).size > 1);

async function learn() {
  const found = Object.fromEntries(Object.entries(shared()).filter(([file, loops]) => loops.every((loop) => read(loop, file) !== null))), seen = new Map();
  for (const loop of LOOPS) {
    const {stdout} = await run('git', ['ls-files', 'assets/*.js', 'assets/*.css', 'cloud/*.js', 'scripts/*.mjs', 'tests/*.js', 'shared/**'], {cwd: join(root, loop)});
    for (const file of stdout.trim().split('\n')) {
      const text = read(loop, file);
      if (text && text.length > 200) seen.set(file, [...(seen.get(file) || []), [loop, text]]);
    }
  }
  for (const [file, versions] of seen) {
    if (found[file]) continue;
    const groups = Object.groupBy(versions, ([, text]) => text), [largest] = Object.values(groups).sort((a, b) => b.length - a.length);
    if (largest.length > 1) found[file] = largest.map(([loop]) => loop);
  }
  const lines = Object.keys(found).sort().map((file) => `  ${JSON.stringify(file)}: ${JSON.stringify(found[file])}`);
  writeFileSync(LIST, `{\n${lines.join(',\n')}\n}\n`);
  console.log(`${lines.length} shared files`);
}
function check() {
  const list = different();
  for (const [file, loops] of list) console.log(`${file} is not the same in ${loops.join(', ')}`);
  if (list.length) process.exitCode = 1;
  else console.log('Every shared file is the same.');
}
async function sync(from) {
  if (!LOOPS.includes(from)) throw new Error(`Name the Loop to copy from: ${LOOPS.join(', ')}`);
  const changed = new Set();
  for (const [file, loops] of different()) {
    if (!loops.includes(from) || read(from, file) === null) continue;
    for (const loop of loops) {
      if (read(loop, file) === read(from, file)) continue;
      writeFileSync(join(root, loop, file), read(from, file));
      changed.add(loop);
      console.log(`${file}: ${from} → ${loop}`);
    }
  }
  for (const loop of new Set([...changed, from])) await run('node', ['scripts/stamp_assets.mjs'], {cwd: join(root, loop)});
  check();
}
async function test() {
  check();
  await Promise.all(LOOPS.map(async (loop) => {
    const cwd = join(root, loop), options = {cwd, maxBuffer: 1e8};
    await run('node', ['scripts/stamp_assets.mjs'], options);
    // npm would need a shell on Windows, so this asks Node directly.
    const result = await run('node', ['--test', 'tests/*.test.js'], options).catch((error) => ((process.exitCode = 1), error));
    const count = (name) => result.stdout.match(new RegExp(`^(?:ℹ|#) ${name} (\\d+)`, 'm'))?.[1] ?? '?';
    console.log(`${loop}: ${count('pass')} passed, ${count('fail')} failed`);
    for (const [line] of result.stdout.matchAll(/^(?:✖|not ok) .*$/gm)) console.log('  ' + line);
  }));
}
const commands = {check, sync, test, learn}, [name = 'check', loop] = process.argv.slice(2);
if (!commands[name]) throw new Error(`Use one of: ${Object.keys(commands).join(', ')}`);
await commands[name](loop);
