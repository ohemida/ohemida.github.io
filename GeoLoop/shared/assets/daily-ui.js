const copy = () => ({
  de: ['Zurück','Übersicht','Bonus spielen','Daily geschafft','Serie','Beste Serie','Bester Tipp','Größter Fortschritt','Treffer','Gerätebestwert'],
  fr: ['Accueil','Aperçu','Jouer au bonus','Défi terminé','Série','Record','Meilleur essai','Meilleur progrès','Indices corrects','Record sur cet appareil'],
  es: ['Inicio','Resumen','Jugar al bonus','Reto completado','Racha','Récord','Mejor intento','Mayor avance','Aciertos','Récord en este dispositivo'],
  pt: ['Início','Resumo','Jogar bônus','Desafio concluído','Sequência','Recorde','Melhor palpite','Maior avanço','Acertos','Recorde neste dispositivo'],
  ja: ['ホーム','振り返り','ボーナス','デイリー達成','連続日数','最長記録','ベスト予想','最大の改善','一致','この端末の最高点'],
})[document.documentElement.lang.split('-')[0]] ||
  ['Return','Overview','Play bonus','Daily complete','Streak','Best streak','Best guess','Biggest gain','Matches','Best on this device'];

// An async comparison or streak refresh can redraw the page during review.
function reviewing() {
  return document.getElementById?.('dle-history')?.hidden === false;
}

export function reviewPanel(content) {
  return `<div id="dle-history" ${reviewing() ? '' : 'hidden'}>${content}</div>`;
}

export function dleActions(bonusAction) {
  const [home, overview, play] = copy();
  const button = (action, label, cls, extra = '') =>
    `<button type="button" class="btn ${cls}" data-action="${action}" ${extra}>${label}</button>`;
  return `<div class="dle-actions">${button('home', home, 'dle-return')}${button('dle-review', overview, '', 'aria-expanded="' + reviewing() + '" aria-controls="dle-history"')}${button(bonusAction, play, 'dle-bonus')}</div>`;
}

export function toggleDleReview() {
  const history = document.getElementById('dle-history');
  if (!history) return;
  history.hidden = !history.hidden;
  document.querySelector('[data-action="dle-review"]').setAttribute('aria-expanded', String(!history.hidden));
}

export function highlights(rows, proximity = false) {
  if (!rows.length) return '';
  const labels = copy();
  let best = rows[0], gain = 0, jump = '';
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i], prev = rows[i - 1];
    if (row.score > best.score) best = row;
    if (row.score - prev.score > gain) {
      gain = row.score - prev.score;
      jump = `#${prev.n} → #${row.n}`;
    }
  }
  const unit = proximity ? '%' : ' ' + labels[8];
  return `<div class="dle-highlights"><span>${labels[6]} <b>#${best.n} · ${best.score}${unit}</b></span>${gain ? `<span>${labels[7]} <b>${jump} · +${gain}${proximity ? ' pp' : ''}</b></span>` : ''}</div>`;
}

// Completed Dailies only. Keep different games, accounts and score scales separate.
function deviceBest(loop, owner, max, total) {
  const key = loop + '-daily-best-v1:' + (owner || 'guest') + ':' + max;
  try {
    const saved = Number(localStorage.getItem(key));
    if (Number.isFinite(saved) && saved >= total && saved <= max) return saved;
    localStorage.setItem(key, String(total));
    return total;
  } catch { return null; }
}

function shardSummary(grants, fmt) {
  // Older finished records only have a known base award.
  if (!grants) return '';
  const [daily, streak, achievements, total] = ({
    de: ['Tagesquiz', 'Serienbonus', 'Erfolge', 'Gesamt'],
    es: ['Reto diario', 'Bono de racha', 'Logros', 'Total'],
    fr: ['Défi du jour', 'Bonus de série', 'Succès', 'Total'],
    pt: ['Desafio diário', 'Bônus de sequência', 'Conquistas', 'Total'],
    ja: ['デイリー', '連続ボーナス', '実績', '合計'],
  })[document.documentElement.lang.split('-')[0]] || ['Daily', 'Streak bonus', 'Achievements', 'Total'];
  const sum = grants.daily + grants.streak + grants.achievements;
  return `<dl class="finish-shards">${[[daily,grants.daily],[streak,grants.streak],[achievements,grants.achievements],[total,sum]]
    .map(([label,n],i) => `<div><dt>${label}</dt><dd>+${fmt(n)}${i === 3 ? ' Loop Shards' : ''}</dd></div>`).join('')}</dl>`;
}

const celebrated = new Set();
export function celebration({loop, owner, day, rows, streak, best, fmt, grants}) {
  const labels = copy();
  const id = [loop, owner, day].join(':');
  const animate = !celebrated.has(id);
  celebrated.add(id);
  const total = rows.reduce((sum, row) => sum + row.score, 0);
  const record = loop && deviceBest(loop, owner, rows.reduce((sum, row) => sum + row.max, 0), total);
  const facts = [
    record != null && labels[9] + ' ' + fmt(record),
    !grants && '+100 Loop Shards',
    streak > 0 && labels[4] + ' ' + fmt(streak),
    best > 0 && labels[5] + ' ' + fmt(best),
  ].filter(Boolean);
  return `<section class="panel daily-finish${animate ? ' celebrate' : ''}">
    <h2>★ ${labels[3]} · ${fmt(total)}</h2>
    <div class="finish-facts">${facts.map(x => `<strong>${x}</strong>`).join('')}</div>
    ${shardSummary(grants, fmt)}
    ${rows.map(({name, score, max}, i) => `<div class="finish-row"><span>${name}</span><i aria-hidden="true"><b style="width:${Math.min(100, 100 * score / max)}%;animation-delay:${i * 85}ms"></b></i><strong>${fmt(score)} / ${fmt(max)}</strong></div>`).join('')}
  </section>`;
}
