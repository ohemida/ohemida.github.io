# Daily Loops

Landing page of dailyloops.net. AniLoop, GameLoop, ToonLoop, GeoLoop and PokeLoop live together in the private repository `Loops`. Old addresses such as `/aniloop.html` are redirected by `404.html`.

**Publishing:** the workflow `.github/workflows/pages.yml` publishes this branch and the built Loops as one site. The Loops’ repository writes them to the branch `loops`; never edit that branch by hand.

Every page uses `hub.css`, `hub.js` and the header of the Loops (`GeoLoop/shared/assets`). The list of Loops is `shared/all/shared/assets/loops.js` in the Loops’ repository.

After updating a catalogue, build the Loops and run `node scripts/build_search.mjs`. Search uses the compact pools of AniLoop, GameLoop and ToonLoop, GeoLoop’s countries and PokeLoop’s Pokémon.
