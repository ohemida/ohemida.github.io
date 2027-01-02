// The people Characters can ask for: English name, German name and shorter ways to write them. The page suggests them while
// someone types. What the server says about them is in cloud/characters.js.
import {PACKS} from '../core.js';

// One line for each generation.
const NAMES = [
  'Brock=Rocko|Misty|Lt. Surge=Major Bob=Surge=Bob|Erika|Koga|Sabrina|Blaine=Pyro|Giovanni|Professor Oak=Professor Eich=Samuel Oak=Samuel Eich|Lance=Siegfried',
  'Falkner=Falk|Bugsy=Kai|Whitney=Bianka|Morty=Jens|Chuck=Hartwig|Jasmine=Jasmin|Pryce=Norbert|Clair=Sandra|Silver=Silber|Kurt',
  'Roxanne=Felizia|Brawly=Kamillo|Wattson=Walter|Flannery=Flavia|Norman|Winona=Wibke|Steven Stone=Troy Trumm=Steven=Troy|Maxie=Marc|Archie=Adrian|Wally=Heiko',
  'Roark=Veit|Gardenia=Silvana|Maylene=Hilda|Crasher Wake=Wellenbrecher Marinus=Wake=Marinus|Fantina=Lamina|Volkner|Cynthia|Cyrus=Zyrus|Professor Rowan=Professor Eibe|Looker=LeBelle',
  'Lenora=Aloe|Burgh=Artie|Elesa=Kamilla|Clay=Turner|Skyla=Géraldine|Drayden=Lysander|Ghetsis=G-Cis|Alder=Lauro|Professor Juniper=Professor Esche|Roxie=Mica',
  'Viola|Grant=Lino|Korrina=Connie|Ramos=Amaro|Clemont=Citro|Valerie|Olympia=Astrid|Diantha|Lysandre=Flordelis|AZ=Azett',
  'Professor Kukui|Lillie=Lilly|Gladion=Gladio|Lusamine=Samantha|Guzma=Bromley|Hau=Tali|Acerola=Lola|Kiawe|Lana=Tracy|Nanu=Yasu',
  'Milo=Yarro|Nessa=Kate|Kabu|Allister=Nio|Opal=Papella|Piers=Nezz|Raihan=Roy|Leon=Delion|Chairman Rose=Präsident Rose=Rose|Marnie=Mary',
  'Katy=Ronah|Brassius=Colzo|Iono=Enigmara|Kofu=Kombu|Larry=Aoki|Grusha|Geeta=Sagaria|Nemona=Nemila|Arven=Pepper|Penny=Cosima',
];
const short = (name) => (name.startsWith('Professor ') ? [name.slice(10)] : []);
export const PEOPLE = NAMES.flatMap((line, i) => line.split('|').map((entry) => {
  const [name, german = name, ...more] = entry.split('=');
  return {name, names: {en: name, de: german}, aliases: [...short(name), ...short(german), ...more], generation: PACKS[i].generation};
}));
