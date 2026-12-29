// Runs before the first paint, so the page never flashes in another theme.
try {
  const {dataset} = document.documentElement, mode = localStorage.getItem('loop-design-mode:dailyloops') ?? localStorage.getItem('loop-design-mode');
  if (mode === 'color') dataset.dmode = mode;
  dataset.theme = localStorage.getItem('loop-theme:dailyloops') || 'original';
} catch {}
