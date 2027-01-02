// Rectangles in source-image percentages, optionally followed by a non-16:9 aspect ratio.
// Keep the original media, pool preview and answer reveal unchanged.
const areas = {
  'sMhRJ5DDK2JeWgAYxzZ5fIxFnsg.jpg': [26,0,97,24],
  'aBJgCMjzkgYhH1XhlNM9nZreHZV.jpg': [50,2,100,35],
  '5nUiyPvJ4Ad8yrPpDA8lZqMOXoF.jpg': [25,52,74,99],
  'jzxWHLHB9Yy8cYCEyc7A7B1bnkb.jpg': [53,2,97,47],
  '1Th2QAV3tRaKLbuYgNf3WJLxMQG.jpg': [24,17,64,44,1.33333],
  '1i8rdpChdVq7qTZDUBnbe7U6lwO.jpg': [23,4,76,23],
  '22h4lNjlm3XYGJimNaKk61NS3Hj.jpg': [5,73,95,100],
  '2ifZDOiZMeXDGmt3qbIMGzZEcR4.jpg': [87,1,100,59],
  '2spWjzr73zJ2OkfiTMFvoo1kyia.jpg': [44,30,100,58],
  '2usF6FWTCjCzgYFTxB3afN1MWjB.jpg': [24,0,73,26],
  '32DA5PScqriDj52qAzlzyV49NYk.jpg': [23,4,76,23],
  '34zvyYk2c28YebYaReGDAycibGp.jpg': [0,0,52,28],
  '44oyZawdN1zrGGYLsGdqb0NvIzk.jpg': [0,0,45,24],
  '4NamosZbRCpnkxHeGhZVfqztwUn.jpg': [15,5,85,81],
  '4SZiokNMSPXoCTbyUeUiylUnHAF.jpg': [8,7,37,44,1.33333],
  '4eRuuOPkO5mwkDJEGT1QDgTz6ME.jpg': [3,2,92,45],
  '4lfk9rGFESFHZVkGWpR6YCu3H0f.jpg': [12,9,90,31,1.33333],
  '4xXMvj0R3sH4NDw5mN4RlBuUCGH.jpg': [37,36,93,80],
  '5AQgq3xPix22lZVUU3OKoENLLrQ.jpg': [1,4,46,46],
  '5KM8mYNnxNUDfBgB2zR1dPahv0S.jpg': [12,9,90,31,1.33333],
  '5Nb51S9AWryLikwVzVA0cBjMJD2.jpg': [40,50,59,77],
  '5jtiy5cIJn4bbf3CT30zLYl5HXC.jpg': [0,79,67,100],
  '5wdjWgDTjZJAUdgH7XwdCEKJTSt.jpg': [4,74,48,90],
  '67xGsfjxpLyPUXBG4F3c9KjPdqS.jpg': [0,66,51,100],
  '6NkSadJc0e4oDL8p5H8aAY0hxLD.jpg': [34,3,66,30],
  '6O0XitaBkNJL4BPcWVXInTBRlxP.jpg': [0,67,44,100],
  '6vmULEgZIlzp1eGbTV0SlyBq4vB.jpg': [0,53,60,100],
  '6zJOiQn7wdyYZCG4ZpzWazozEtc.jpg': [20,3,67,34,1.33333],
  '85XG1JlaF287qgMhsEyTP0eVFuI.jpg': [26,11,84,38,1.33333],
  '88mWs0UFDPj0CdiYRNr2yC1X3QM.jpg': [26,11,84,38,1.33333],
  '9Flqg1Sboqy3dmzX1zvSb1P1GPm.jpg': [77,58,100,98],
  '9PcSBiv8Krt4pYZekueHggM0CIY.jpg': [2,0,44,55],
  '9Y5BoIZ5wDimPHcmN17sHr6OV6H.jpg': [29,16,74,51],
  '9hdk7xzNcHDVZD2Oie5wcNqpm8C.jpg': [0,66,51,100],
  'AIkAJn2G5OF49Z6gHTUcHy5IqA.jpg': [0,69,52,100],
  'AcmKDcZTw0l7NVPm1gGJkmAl03J.jpg': [77,70,100,95],
  'GUqSR6NDqgdPQRhmo0fdUFT6Fw.jpg': [31,10,74,89],
  'aUCwzqGqfs8aUZOk8FFg0sVNizP.jpg': [5,0,47,55],
  'aZloqML8av2hl3Xx5wlpiFGWLZm.jpg': [77,58,100,98],
  'ay3MxQdMikf5AFgLpkxEIG3OqWN.jpg': [12,4,29,30],
  'bJUMDDlm2RM5g1TLOdYJdv10V3h.jpg': [34,3,66,30],
  'bRXW06BMzccWJtmc1prBPXJEQee.jpg': [[77,58,100,98],[2,5,60,37]],
  'bSUEqDwikEEOkEkziqHexGfISao.jpg': [27,5,73,35,1.33333],
  'bWg0hzASnvTlYR1sBYGQMKqKNzE.jpg': [4,54,34,80],
  'cAkIv5inXiGhdvP8Vpsw76Q94Hq.jpg': [34,3,66,30],
  'cEwvyO9280EgmWzJ84786AUgAyy.jpg': [0,4,35,46,1.33333],
  'cGpPzEtvMEQYWvXRmfcKVXvqtzW.jpg': [2,0,44,55],
  'd0H5QWxuqO739gdFQTTDGtiD1ds.jpg': [23,4,76,23],
  'd1IPfYAg0ot6M7UwyauxlJtgw5D.jpg': [26,11,84,38,1.33333],
  'dczeuQqfXnhztJN8FR3LkUkr06k.jpg': [20,6,58,39,1.33333],
  'e4BXAHeHx0duwQcTvuqoVgf1ShP.jpg': [12,9,90,31,1.33333],
  'egghhzTTEjSL5iv39WKMOVH7IVO.jpg': [0,0,38,28],
  'f1ZWnxkJmYP3yc7gG6SSFZpVaPy.jpg': [47,6,97,33],
  'fYmhqbMOi1ThMIvz5sT5hsOcQuc.jpg': [0,13,40,50],
  'fnASY0I4FNLeQbCgiA487PErZeQ.jpg': [58,29,100,64],
  'frb8rDJS3YbKHI8Wz776MjMHOto.jpg': [3,49,37,77],
  'fuz0mymQ5eSjBFbLGeAoFpJA6kQ.jpg': [16,57,87,100],
  'g58ISN5DMzPklKNbyQIUlUnNWNS.jpg': [0,0,100,27,1.33333],
  'gA4VzKWwVq4yK9izdSl3DkWFcDQ.jpg': [0,53,60,100],
  'hiLDrZmakwKqQ3gfBDaxYPTopfC.jpg': [12,9,90,31,1.33333],
  'hsY2TvY4Cuwz9QYS46G6Sh6OkPK.jpg': [55,41,97,71],
  'i9ttsympLK9TvsdHyPCwj3pQI47.jpg': [23,4,76,23],
  'iFCOvTPW9h0JUora5Io62fHy0YO.jpg': [0,53,60,100],
  'iKcLmrsxMl2SFJ6RBcedcD08ycV.jpg': [7,55,39,81],
  'ijgS04JeL5O9HJmomU237ZIIEQ5.jpg': [0,69,50,100],
  'ipHjKnhau0QiNYrD7SwZHWCkUZS.jpg': [62,61,92,83],
  'jBnnRtCx4efzYJNkCxcQQPVXTW9.jpg': [27,5,65,36,1.33333],
  'jDQNDO3MkzbNC35m6BgnJuYHT70.jpg': [15,5,32,30],
  'jFh4Z9xBf7ZV1NA6Ius40LfcZeV.jpg': [0,0,49,60],
  'jIoh7H3ZsIzuj7Wol6WejjTNygU.jpg': [1,53,35,79],
  'jMVG4fu74SADlSr3SMxsaHEznET.jpg': [30,58,64,95],
  'jPCgA5jgWQ1gGSPTjp7FD7nMrI7.jpg': [77,58,100,98],
  'jmOi0UUF24NtCalplpnq8KGVm1p.jpg': [77,58,100,98],
  'k7NOe6h2dwL42OX7o8BoRvvc3MR.jpg': [12,9,90,31,1.33333],
  'keegrS3sh1drzTgDJd3Sn6kS48x.jpg': [40,33,100,76],
  'kiEbd0Uej05XdtZYKd5aVP3SdGb.jpg': [26,11,84,38,1.33333],
  'kqDYkVnmeaDdl794usffU0mWcRJ.jpg': [29,2,70,26],
  'lhet5KY46ktgI9aaEbHFcOOm5rn.jpg': [7,9,79,98],
  'llK6a6mK4b4HyAvC5IXGi1UCxti.jpg': [26,11,84,38,1.33333],
  'lxtzjFRFEWhC9YExOeiZIxV1n17.jpg': [28,2,77,22],
  'mHMHvAvsvTnLgqI1oWDB5vKuZ75.jpg': [26,11,84,38,1.33333],
  'mSCPtn0SHlyiO9NckFFCytafDI0.jpg': [12,9,90,31,1.33333],
  'ma3zUkBmu3VHy1kB7wJOoMjNoTW.jpg': [58,52,88,75],
  'nEZL5GIFJh04yIECwgIf5PQDQKH.jpg': [47,1,99,23],
  'nVgKxvLNsDkMQ92sy6sprxHWV9E.jpg': [59,4,99,24],
  'oEzGvZI7ppF3jZDDQBhVLMg18k0.jpg': [5,62,38,97],
  'oH4ridGea8klzAO4k7CrpdU0Zup.jpg': [0,0,43,33],
  'oq3UDW6bbj7UUJeq886gdgFtrTO.jpg': [57,7,85,24],
  'otOTMWogAX00gUd3pyRUr94JmUA.jpg': [25,2,78,45],
  'p92Coh9U5u5e5XcqeP1drMmlvOu.jpg': [32,3,86,23],
  'pMAC2snLWwd7x5lhVCefz9hLMZS.jpg': [15,5,32,30],
  'puBdVFx6gYxmfdSibynYLIChNet.jpg': [44,3,95,52],
  'pxSS7tOsPrgyWrwQzVyLknIf0pe.jpg': [12,9,90,31,1.33333],
  'qUJnH8lh7IpmiT9bWkF54jTO90N.jpg': [0,4,35,46,1.31282],
  'qjDzUUUaCulcnO1XvZMndtSNGae.jpg': [22,8,80,32],
  'rgNzpb1zGBhQIqVUhQDw58bqK9B.jpg': [26,11,84,38,1.33333],
  'sTP2Ua89TTGZqkRtjMRZOIHKtKR.jpg': [23,4,76,23],
  'st9J9hPPktb3GHcEheCyx7HpfEu.jpg': [60,34,94,58],
  'tSbBQFsdiNAo6TGkWy8BUqxcXsY.jpg': [2,25,66,70],
  'tb1rz3WQV2Q7CmypBIuDcnZEDYT.jpg': [25,58,72,88],
  'tmkocbqqiqr25N1g5vtAT7sqdFK.jpg': [77,58,100,98],
  'tzpBKiqSe49e2WJgXn5imm8l5cm.jpg': [2,0,44,55],
  'uCZ7c4wN9KgUJoNrN7rWEszGi8O.jpg': [0,45,62,97],
  'uFMZuchTxhX3VT4Neuiyd1ZjeZL.jpg': [22,6,68,45,1.33333],
  'uG00CB6Lq3FUtjmoe63mCpHVcMA.jpg': [34,3,66,30],
  'uenZvwGFqCw9dH4FBWNdqMlHOQq.jpg': [45,23,93,77],
  'ug9IiqK9u2xczFnRoThzQKkpDMv.jpg': [53,66,100,100],
  'uqT7kC9lyzHRxu9H0eDcmpneeSq.jpg': [12,4,29,30],
  'vCOOciaRnPftIskQMF6yCUKZuYW.jpg': [31,20,64,42,1.33333],
  'vDVf9hNQvybKjiXfgHLThTVp3q8.jpg': [19,58,77,100],
  'vFd4M40WdCVATFjyaDE3Iy1CrLr.jpg': [9,20,90,78],
  'wOk6jCP0nSG9BaIzczTD16ChBfv.jpg': [26,11,84,38,1.33333],
  'wjEaPlPmKAJqJ2HnuJwmXKv6aH7.jpg': [14,13,87,30],
  'wmPBDKmukngjfwAR4a5qGDugUFu.jpg': [16,5,51,21],
  'x0xc40yqkwbVZzxPGWzjNTzwwcm.jpg': [23,4,76,23],
  'xIq3PEX9r42zyRqgmJOGjfpBT9j.jpg': [34,3,66,30],
  'xPYkg0MJjtH346VbG8B2xMwXWCj.jpg': [29,0,95,50],
  'xUgUSRJkUIi1oUIP02JTNT1iYS4.jpg': [53,0,92,37],
  'xUx9P83PBBVD2GkdMAJNAbECpZz.jpg': [12,4,29,30],
  'xdikIpkrdPTf8NumvwBlo1BzIy3.jpg': [44,67,77,89],
  'y5vTPQtEEXKmiq6T81sSPgsf6YH.jpg': [30,79,70,93],
  'ySvysUkAEOLsfbLdrJPQlG0SnA.jpg': [23,4,76,23],
  'ycNsdtC71RiVcoabb3sTZNzIoZ9.jpg': [6,40,46,68],
  'yvxKSCT20h1Mjh92W9NbnwSZYiG.jpg': [0,0,16,23],
  'zAeHmhb5Ca22IDxW9YjlAVI014z.jpg': [0,53,60,100],
  'zBPeJNl3a1cYaNHNw8fr0hDSQtv.jpg': [70,76,100,100],
  'za2WhNPyeWXft8jj29JbO8fqpSU.jpg': [12,9,90,31,1.33333],
};
export function titleArea(src) {
  return typeof src === 'string' ? areas[src.split(/[?#]/)[0].split('/').pop()] : undefined;
}
function fit(area, cover) {
  if (!area || !area[4]) return area;
  const ratio = area[4] / (16 / 9);
  const limit = cover ? Math.max : Math.min;
  return area.slice(0, 4).map((v, i) => 50 + (v - 50) * limit(1, i % 2 ? 1 / ratio : ratio));
}
// Match the upstream cover crop. Local shuffle stretches the original into a grid.
export function project(area, x, y, scale, cover = true) {
  if (!area) return null;
  if (Array.isArray(area[0])) {
    const parts = area.map(rect => project(rect, x, y, scale, cover)).filter(Boolean);
    return parts.length ? parts : null;
  }
  const coords = cover ? fit(area, true) : area;
  const [l,t,r,b] = coords.slice(0,4).map((v,i) =>
    Math.min(100, Math.max(0, v * scale - (i % 2 ? y : x) * (scale - 1))));
  return l < r && t < b ? [l,t,r,b] : null;
}
export function tileArea(area, piece, cover = true) {
  return project(area, piece % 3 * 50, Math.floor(piece / 3) * 50, 3, cover);
}
function cutout(area) {
  if (!Array.isArray(area) || area.length < 4 || !area.every(Number.isFinite)) return '';
  const [l,t,r,b] = fit(area, false).map(v => +v.toFixed(3) + '%');
  // Clip the image itself so CSS zoom moves the cutout together with the scene.
  const start = l + ' ' + t;
  return ',' + start + ',' + r + ' ' + t + ',' + r + ' ' + b + ',' + l + ' ' + b + ',' + start + ',0 0';
}
export function hideTitle(area) {
  const holes = Array.isArray(area?.[0]) ? area.map(cutout).join('') : cutout(area);
  return holes ? 'clip-path:polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0' + holes + ');' : '';
}

// Prefer clear scenes. Keep all original indices valid for active sessions and the media library.
function hiddenArea(box) {
  if (!box) return 0;
  if (Array.isArray(box[0])) return box.reduce((sum, part) => sum + hiddenArea(part), 0);
  return (box[2] - box[0]) * (box[3] - box[1]);
}
export function rankFrames(shots, order, shown) {
  const ranks = new Map();
  for (const i of order) {
    const url = shots[i];
    const repeated = shots.indexOf(url) !== i;
    const cost = hiddenArea(titleArea(url));
    // For equal cutouts preserve the seeded shuffle, preferring scenes not in recent rounds.
    ranks.set(i, (repeated ? 100000 : 0) + cost + (shown?.has(url) ? 0.01 : 0));
  }
  return order.slice().sort((i, j) => ranks.get(i) - ranks.get(j));
}
