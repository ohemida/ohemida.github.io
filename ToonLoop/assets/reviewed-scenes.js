// Verified additional scenes from the catalogue provider, appended after existing indices.
export const extras = {
  "tv-4231": [
    "https://image.tmdb.org/t/p/w1280/uxLe3HwUbOwkDI1ev30uYFPwft5.jpg"
  ],
  "tv-544": [
    "https://image.tmdb.org/t/p/w1280/h65wLauAibiNywgh8MkHqM3vKoW.jpg"
  ],
  "tv-114772": [
    "https://image.tmdb.org/t/p/w1280/sb9FjOgEsQfD4bvmQlAOf2du1bb.jpg",
    "https://image.tmdb.org/t/p/w1280/qJ25wdSD49TWodqpiEM9l32wOEe.jpg"
  ],
  "mv-10715": [
    "https://image.tmdb.org/t/p/w1280/lgUJ5Jco9iGh1P4iHq3zdDFvHbL.jpg",
    "https://image.tmdb.org/t/p/w1280/k9zgkwbgaJ7SgyOYXUjf809f2Qe.jpg"
  ],
  "tv-92885": [
    "https://image.tmdb.org/t/p/w1280/zs6XaPBEvoLT4c8I4WA955pHHmM.jpg",
    "https://image.tmdb.org/t/p/w1280/gJoGkzniKKTclXClB8pRuy7eiOZ.jpg"
  ],
  "tv-10821": [
    "https://image.tmdb.org/t/p/w1280/hMlBA2y4BXrvj1VZLZi6ESPaawE.jpg"
  ],
  "mv-18937": [
    "https://image.tmdb.org/t/p/w1280/sMhRJ5DDK2JeWgAYxzZ5fIxFnsg.jpg"
  ],
  "mv-49992": [
    "https://image.tmdb.org/t/p/w1280/aBJgCMjzkgYhH1XhlNM9nZreHZV.jpg"
  ],
  "mv-26505": [
    "https://image.tmdb.org/t/p/w1280/5nUiyPvJ4Ad8yrPpDA8lZqMOXoF.jpg"
  ],
  "tv-4350": [
    "https://image.tmdb.org/t/p/w1280/jzxWHLHB9Yy8cYCEyc7A7B1bnkb.jpg"
  ]
};
export const withReviewedScenes = (id, urls) => [...new Set([...urls, ...(extras[id] || [])])];
