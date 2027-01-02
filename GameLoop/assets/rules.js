// What is different about GameLoop's questions and answers. The rules all Loops share are in shared/assets/core.js.
export {extras} from './reviewed-scenes.js';
export const CATEGORIES = [
  {
    id: 'screenshot',
    name: 'Screenshots',
    verb: 'Guess the game',
    icon: '▧',
    max: 30000,
    rounds: 3,
    description: 'A single in-game shot. Which game is it?',
  },
  {
    id: 'character',
    name: 'Characters',
    verb: 'Name the characters',
    icon: '♙',
    max: 30000,
    rounds: 3,
    description: 'Familiar faces. Can you name them and their game?',
  },
  {
    id: 'opening',
    name: 'Silhouette',
    verb: 'Guess the game',
    icon: '◐',
    max: 15000,
    rounds: 3,
    description: 'A main character in black. Which game is it from?',
  },
  {
    id: 'ending',
    name: 'Covers',
    verb: 'Guess the game',
    icon: '▣',
    max: 15000,
    rounds: 3,
    description: 'A blurred box cover. Can you still tell?',
  },
  {
    id: 'anidle',
    name: 'Gamedle',
    verb: 'Find the game',
    icon: '◈',
    max: 10000,
    rounds: 1,
    description: 'Follow the year, developer, publisher and tags to the answer.',
  },
];
/** The Silhouette category of Daily and Infinity rounds. It keeps the id of the music category it replaced on
 *  15 December 2026, so stored scores, statistics and leaderboards stay comparable. */
export const SILHOUETTE_SLOT = 'opening';
/** Blur radius (px at 480 px width) of a Covers question before and after its clue. */
export const COVER_BLUR = [14, 7];
export const ZOOM = {
  id: 'zoom',
  name: 'Zoom',
  verb: 'Guess the game',
  max: 30000,
  rounds: 3,
  description: 'Guess the game from a zoomed-in screenshot.',
  loopOnly: true,
};
export const SHUFFLE = {
  id: 'shuffle',
  name: 'Shuffle',
  verb: 'Guess the game',
  max: 30000,
  rounds: 3,
  description: 'Guess the game from a scene cut into shuffled tiles.',
  loopOnly: true,
};
export const SILHOUETTE = {
  id: 'silhouette',
  name: 'Silhouette',
  verb: 'Guess the game',
  max: 30000,
  rounds: 3,
  description: 'Name the game from the silhouette of its main character.',
  loopOnly: true,
};
export const CONNECTIONS = {id: 'connections', name: 'Connections', verb: 'Find the four groups', icon: '▦', max: 10000, rounds: 1, loopOnly: true,
  description: 'Group 16 titles by developer, publisher, decade or genre. Four mistakes end the board.'};
/** First archived daily (fresh start with the current anime library); the archive offers every day from here up to yesterday. */
export const ARCHIVE_START = '2026-12-10';
export function eligible(entry, category) {
  if (category === 'screenshot' || category === 'zoom') return Boolean(entry.screenshots?.length);
  if (category === 'character') return Boolean(entry.characters?.length || (entry.characterImage && entry.character));
  // GameLoop: Artwork (opening) shows official art, Covers (ending) a blurred box cover.
  // Silhouette (the music previews before 15 December 2026): the main character in black.
  if (category === SILHOUETTE_SLOT) return Boolean(entry.silhouette);
  if (category === 'ending') return Boolean(entry.ending?.image);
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
/** Only the exact entry counts: entries of one series (GTA III and GTA V) are different answers. */
export function sameSeries(a, b) {
  return !!a && !!b && (a.canonicalId || a.id) === (b.canonicalId || b.id);
}
/** The clues of the -dle, by the guess that opens them. */
export const MILESTONES = {8: 'Developer', 13: 'Cover', 18: 'Summary', 22: 'Final clue'};
/** What a round is about, for the message when the list is too short. */
export const THINGS = 'games';
export const OWN_CATEGORIES = [];
/** Another entry of the same series is a different answer. */
export const FRANCHISE_COUNTS = false;
/** For a character, every title it appears in counts, not only the one asked for. */
export const WORKS_COUNT = true;
/** Whether the -dle compares platforms: the families a game came out on (PC, PlayStation, Xbox, Nintendo …). */
export const PLATFORMS = true;
export const REPEATS_LAST = false;
