// What is different about AniLoop's questions and answers. The rules all Loops share are in shared/assets/core.js.
export const CATEGORIES = [
  {
    id: 'screenshot',
    name: 'Screenshots',
    verb: 'Guess the anime',
    icon: '▧',
    max: 30000,
    rounds: 3,
    description: 'A single scene. Which anime is it?',
  },
  {
    id: 'character',
    name: 'Characters',
    verb: 'Name the characters',
    icon: '♙',
    max: 30000,
    rounds: 3,
    description: 'Familiar faces. Can you name them?',
  },
  {
    id: 'opening',
    name: 'Openings',
    verb: 'Guess the opening',
    icon: '♫',
    max: 15000,
    rounds: 3,
    description: 'You know the tune. Find the anime.',
  },
  {
    id: 'ending',
    name: 'Endings',
    verb: 'Guess the ending',
    icon: '♪',
    max: 15000,
    rounds: 3,
    description: 'The credits roll. Keep guessing.',
  },
  {
    id: 'anidle',
    name: 'Anidle',
    verb: 'Find the anime',
    icon: '◈',
    max: 10000,
    rounds: 1,
    description: 'Follow the year, studio, and tags to the answer.',
  },
];
export const ZOOM = {
  id: 'zoom',
  name: 'Zoom',
  verb: 'Guess the anime',
  max: 30000,
  rounds: 3,
  description: 'Guess the anime from a zoomed-in scene.',
  loopOnly: true,
};
export const SHUFFLE = {
  id: 'shuffle',
  name: 'Shuffle',
  verb: 'Guess the anime',
  max: 30000,
  rounds: 3,
  description: 'Guess the anime from a scene cut into shuffled tiles.',
  loopOnly: true,
};
export const EYES = {
  id: 'eyes',
  name: 'Eyes Only',
  verb: 'Guess the anime',
  max: 30000,
  rounds: 3,
  description: "Guess the anime from the main character's eyes.",
  loopOnly: true,
};
export const SILHOUETTE = {
  id: 'silhouette',
  name: 'Silhouette',
  verb: 'Guess the anime',
  max: 30000,
  rounds: 3,
  description: 'Name the anime from the silhouette of its main character.',
  loopOnly: true,
};
/** Category loop only, listed under "More categories". */
export const CONNECTIONS = {id: 'connections', name: 'Connections', verb: 'Find the four groups', icon: '▦', max: 10000, rounds: 1, loopOnly: true,
  description: 'Group 16 titles by studio, source, decade or genre. Four mistakes end the board.'};
/** Anime tagged Nudity (as a main or secondary tag) open with a blurred first image and a warning. Masked
 *  entries from the server carry the flag as `sensitive`. */
export const isSensitive = (a) =>
  !!a && (a.sensitive === true || (a.tags || []).includes('Nudity') || (a.secondary || []).includes('Nudity'));
/** First archived daily (fresh start with the current anime library); the archive offers every day from here up to yesterday. */
export const ARCHIVE_START = '2026-12-01';
export function eligible(entry, category) {
  if (category === 'screenshot' || category === 'zoom') return Boolean(entry.screenshots?.length);
  if (category === 'character') return Boolean(entry.characters?.length || (entry.characterImage && entry.character));
  if (category === 'opening' || category === 'ending')
    return Boolean(entry[category]?.audio || entry[category]?.video || entry[category]?.demo);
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
/** Seasons of one show share a `series` key in the pool; in Anidle, guessing any of them counts. */
export function sameSeries(a, b) {
  return !!a && !!b && ((a.canonicalId || a.id) === (b.canonicalId || b.id) || (!!a.series && a.series === b.series));
}
/** The clues of the -dle, by the guess that opens them. */
export const MILESTONES = {13: 'Cover', 18: 'Synopsis', 22: 'Character'};
/** What a round is about, for the message when the list is too short. */
export const THINGS = 'anime';
/** The ending and opening are songs here, so no category shows the silhouette in their place. */
export const SILHOUETTE_SLOT = null;
/** Category loop only, only in this Loop. */
export const OWN_CATEGORIES = [EYES];
/** Whether a title of the same franchise is accepted as an answer. */
export const FRANCHISE_COUNTS = false;
/** For a character, every title it appears in counts, not only the one asked for. */
export const WORKS_COUNT = false;
/** Whether the -dle compares platforms. */
export const PLATFORMS = false;
/** A scene that is listed twice comes last. */
export const REPEATS_LAST = true;
/** Scenes added later, by title (see sceneOrder in shared/assets/core.js). */
export const extras = {};
