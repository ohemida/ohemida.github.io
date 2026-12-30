// Runs before the first paint, so the page never flashes in another theme.
try {
  const {dataset} = document.documentElement, mode = localStorage.getItem('loop-design-mode:dailyloops') ?? localStorage.getItem('loop-design-mode');
  if (mode === 'color') dataset.dmode = mode;
  // Another language: lang.js shows the page once its texts are in place (hub.css shows it after a second in any case).
  if ((localStorage.getItem('loop-language:dailyloops') ?? localStorage.getItem('loops-language') ?? 'en') !== 'en') dataset.wait = '';
  dataset.theme = localStorage.getItem('loop-theme:dailyloops') || 'original';
} catch {}
