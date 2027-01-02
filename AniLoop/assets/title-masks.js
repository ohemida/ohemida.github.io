// Rectangles in source-image percentages, optionally followed by a non-16:9 aspect ratio.
// Keep the original media, pool preview and answer reveal unchanged.
const areas = {
  '63uYPMTUUJ82E0ugRCaO2x52agW.jpg': [[1,37,25,55],[47,93,76,100]],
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
