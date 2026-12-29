# Daily Loops

Landing page for dailyloops.net. AniLoop, GameLoop, ToonLoop, GeoLoop and PokeLoop are sibling repositories served under their respective paths. Old addresses such as `/aniloop.html` are redirected by `404.html`.

Every page uses `hub.css`, `hub.js` and the header of the Loops (`GeoLoop/shared/assets`). The list of Loops is `shared/assets/loops.js`, the same file in all five repositories: `node scripts/loops.mjs check`. Publish the Loops before this site when a shared file changes.

Run `node scripts/build_search.mjs` after updating a catalog. Search uses the three entertainment games’ compact pools, GeoLoop’s country catalog and PokeLoop’s Pokémon catalog.
