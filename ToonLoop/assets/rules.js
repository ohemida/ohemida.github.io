// What is different about ToonLoop's questions and answers. The rules all Loops share are in shared/assets/core.js.
export {extras} from './reviewed-scenes.js';
export const CATEGORIES = [
  {
    id: 'screenshot',
    name: 'Scenes',
    verb: 'Guess the cartoon',
    icon: '▧',
    max: 30000,
    rounds: 3,
    description: 'A single scene. Which cartoon is it?',
  },
  {
    id: 'character',
    name: 'Characters',
    verb: 'Name the characters',
    icon: '♙',
    max: 30000,
    rounds: 3,
    description: 'Familiar faces. Can you name them and their cartoon?',
  },
  {
    id: 'ending',
    name: 'Silhouette',
    verb: 'Guess the cartoon',
    icon: '◐',
    max: 15000,
    rounds: 3,
    description: 'A main character in black. Which cartoon is it from?',
  },
  {
    id: 'opening',
    name: 'Posters',
    verb: 'Guess the cartoon',
    icon: '✎',
    max: 15000,
    rounds: 3,
    description: 'Poster art without the title. Which cartoon is it?',
  },
  {
    id: 'anidle',
    name: 'Toondle',
    verb: 'Find the cartoon',
    icon: '◈',
    max: 10000,
    rounds: 1,
    description: 'Follow the year, studio, network and tags to the answer.',
  },
];
/** The Silhouette category of Daily and Infinity rounds. It keeps the id of the music category it replaced on
 *  15 December 2026, so stored scores, statistics and leaderboards stay comparable. */
export const SILHOUETTE_SLOT = 'ending';
export const ZOOM = {
  id: 'zoom',
  name: 'Zoom',
  verb: 'Guess the cartoon',
  max: 30000,
  rounds: 3,
  description: 'Guess the cartoon from a zoomed-in scene.',
  loopOnly: true,
};
export const SHUFFLE = {
  id: 'shuffle',
  name: 'Shuffle',
  verb: 'Guess the cartoon',
  max: 30000,
  rounds: 3,
  description: 'Guess the cartoon from a scene cut into shuffled tiles.',
  loopOnly: true,
};
export const SILHOUETTE = {
  id: 'silhouette',
  name: 'Silhouette',
  verb: 'Guess the cartoon',
  max: 30000,
  rounds: 3,
  description: 'Name the cartoon from the silhouette of its main character.',
  loopOnly: true,
};
export const CONNECTIONS = {id: 'connections', name: 'Connections', verb: 'Find the four groups', icon: '▦', max: 10000, rounds: 1, loopOnly: true,
  description: 'Group 16 titles by studio, source, decade or genre. Four mistakes end the board.'};
/** First archived daily (fresh start with the current anime library); the archive offers every day from here up to yesterday. */
export const ARCHIVE_START = '2026-12-10';
export function eligible(entry, category) {
  // A Scenes question shows three different frames; entries left with fewer after removing duplicate and
  // live-action pictures (scripts/scene-rejects.json) stay out of Scenes. Zoom needs one picture.
  if (category === 'screenshot') return (entry.screenshots?.length || 0) >= 3;
  if (category === 'zoom') return Boolean(entry.screenshots?.length);
  if (category === 'character') return Boolean(entry.characters?.length || (entry.characterImage && entry.character));
  // ToonLoop: Posters (opening) shows textless poster art, Logos (ending) a blurred title logo.
  if (category === 'opening') return Boolean(entry.opening?.images?.length);
  // Silhouette (the music previews before 15 December 2026): the main character in black.
  if (category === SILHOUETTE_SLOT) return Boolean(entry.silhouette);
  return (
    Number.isFinite(entry.year) &&
    Number.isFinite(entry.score) &&
    Boolean(entry.studio) &&
    Boolean(entry.source) &&
    Boolean(entry.genres?.length) &&
    Boolean(entry.cover) &&
    Boolean(entry.synopsis || entry.hasSynopsis) &&
    Boolean(entry.popularCharacter)
  );
}
/** The same cartoon, or another title of its franchise: in Toondle, guessing either solves it. */
export function sameSeries(a, b) {
  if (!a || !b) return false;
  if ((a.canonicalId || a.id) === (b.canonicalId || b.id)) return true;
  return (a.seriesTitles || []).includes(b.title) || (b.seriesTitles || []).includes(a.title);
}
/** The clues of the -dle, by the guess that opens them. */
export const MILESTONES = {13: 'Cover', 18: 'Summary', 22: 'Final clue'};
/** What a round is about, for the message when the list is too short. */
export const THINGS = 'cartoons';
export const OWN_CATEGORIES = [];
/** A show and its movie, sequels and spin-offs all count (seriesTitles, see scripts/fill_series.mjs). */
export const FRANCHISE_COUNTS = true;
/** For a character, every title it appears in counts, not only the one asked for. */
export const WORKS_COUNT = true;
/** Whether the -dle compares platforms. */
export const PLATFORMS = false;
export const REPEATS_LAST = false;
