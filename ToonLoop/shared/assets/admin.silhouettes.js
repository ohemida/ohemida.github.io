import {poolEntries} from '../../assets/loop.js';

export function silhouetteReview({request, node, btn, fmt, escapeHtml, status}) {
  // Silhouette review: the main character picture of every title (data/silhouette-candidates.json), shown in
  // black by CSS, marked yes / no / open by an admin.
  const VERDICT_NEXT = {undefined: 'yes', yes: 'no', no: null};
  const silhouettes = {open: false, list: [], verdicts: {}, filter: 'open'};
  async function openSilhouettes(button) {
    button.disabled = true;
    status.textContent = 'Loading silhouettes…';
    try {
      const [index, pool, review] = await Promise.all([
        fetch('data/silhouette-candidates.json', {cache: 'no-store'}).then((r) => (r.ok ? r.json() : {})),
        fetch('data/pool-lite.json').then((r) => r.json()),
        request('/api/admin/action', {action: 'read-silhouettes'}),
      ]);
      const titles = new Map(poolEntries(pool).map((a) => [a.id, a.englishTitle || a.title]));
      // A candidate is a picture address, or {image, name} under "<title id>@<n>" (several characters per title).
      silhouettes.list = Object.entries(index)
        .map(([id, value]) => ({id, ...(typeof value === 'string' ? {image: value} : value), title: titles.get(id.split('@')[0])}))
        .filter((s) => s.title)
        .sort((a, b) => a.title.localeCompare(b.title) || a.id.localeCompare(b.id));
      silhouettes.verdicts = review.verdicts || {};
      silhouettes.open = true;
      button.textContent = 'Reload review';
      status.textContent = `${silhouettes.list.length} silhouettes loaded.`;
      drawSilhouettes();
    } catch (error) {
      status.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  }
  function drawSilhouettes() {
    const box = document.querySelector('#silhouette-review');
    box.hidden = !silhouettes.open;
    if (!silhouettes.open) return;
    const verdict = (id) => silhouettes.verdicts[id] || 'open';
    const tabs = node('div', null, 'row silhouette-tabs');
    const labels = {open: 'Open', yes: 'Yes', no: 'No', all: 'All'};
    const tabButtons = {};
    // The counts follow every click without redrawing the grid (which would lose the scroll position).
    const recount = () => {
      const counts = {all: silhouettes.list.length, open: 0, yes: 0, no: 0};
      for (const s of silhouettes.list) counts[verdict(s.id)]++;
      for (const [key, b] of Object.entries(tabButtons)) b.textContent = `${labels[key]} (${fmt(counts[key])})`;
    };
    for (const key of Object.keys(labels)) {
      tabButtons[key] = btn(labels[key], () => {
        silhouettes.filter = key;
        drawSilhouettes();
      }, silhouettes.filter === key ? '' : 'ghost');
      tabs.append(tabButtons[key]);
    }
    recount();
    const grid = node('div', null, 'silhouette-grid');
    const shown = silhouettes.list.filter((s) => silhouettes.filter === 'all' || verdict(s.id) === silhouettes.filter);
    for (const s of shown) {
      const tile = node('button', null, 'silhouette-tile is-' + verdict(s.id));
      tile.type = 'button';
      tile.title = s.name ? `${s.title} · ${s.name}` : s.title;
      tile.innerHTML = `<span class="silhouette-figure"><img src="${escapeHtml(s.image)}" alt="" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></span><img class="silhouette-cover" src="${escapeHtml(s.image)}" alt="" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"><span class="silhouette-title">${escapeHtml(s.title)}${s.name ? `<br><small>${escapeHtml(s.name)}</small>` : ''}</span>`;
      tile.addEventListener('click', async () => {
        const before = silhouettes.verdicts[s.id];
        const next = VERDICT_NEXT[before];
        if (next) silhouettes.verdicts[s.id] = next;
        else delete silhouettes.verdicts[s.id];
        tile.className = 'silhouette-tile is-' + verdict(s.id);
        recount();
        try {
          await request('/api/admin/action', {action: 'silhouette-review', ids: [s.id], verdict: next});
        } catch (error) {
          if (before) silhouettes.verdicts[s.id] = before;
          else delete silhouettes.verdicts[s.id];
          tile.className = 'silhouette-tile is-' + verdict(s.id);
          recount();
          status.textContent = error.message;
        }
      });
      grid.append(tile);
    }
    const actions = node('div', null, 'row');
    if (silhouettes.filter === 'open' && shown.length)
      actions.append(
        btn(`Mark these ${fmt(shown.length)} as no`, async (b) => {
          if (!confirm(`Mark all ${shown.length} open silhouettes as no?`)) return;
          b.disabled = true;
          try {
            await request('/api/admin/action', {action: 'silhouette-review', ids: shown.map((s) => s.id), verdict: 'no'});
            for (const s of shown) silhouettes.verdicts[s.id] = 'no';
            drawSilhouettes();
          } catch (error) {
            status.textContent = error.message;
            b.disabled = false;
          }
        }, 'ghost'),
      );
    actions.append(
      btn('Copy approved', async () => {
        const approved = silhouettes.list.filter((s) => verdict(s.id) === 'yes').map((s) => s.id);
        await navigator.clipboard.writeText(JSON.stringify(approved));
        status.textContent = `${fmt(approved.length)} approved silhouette ids copied to the clipboard.`;
      }, 'ghost'),
    );
    if (!shown.length) grid.append(node('p', 'Nothing here.', 'muted'));
    box.replaceChildren(tabs, grid, actions);
  }
  document.querySelector('#silhouette-open').addEventListener('click', (event) => openSilhouettes(event.currentTarget));
  return {};
}
