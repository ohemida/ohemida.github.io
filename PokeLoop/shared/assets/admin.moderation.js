// The Moderation tab: profile pictures waiting for review, bug and copyright reports, blocked media.
import {NAME} from '../../assets/loop.js';

const PICTURE = {approved: 'Approved', pending: 'In review', private: 'Private', none: '—'};
export function moderation(page) {
  const {request, write, load, node, btn, fmt, escapeHtml, status, loop} = page;
  function pictures() {
    const box = document.querySelector('#pictures');
    box.replaceChildren();
    const list = (page.data.pictures || []).filter((p) => /^data:image\/(png|jpeg|webp);base64,/.test(p.pictureUrl));
    const actions = document.querySelector('#picture-actions');
    actions.replaceChildren();
    if (list.some((p) => !p.reviewId)) {
      actions.append(
        btn(`Approve all pending pictures`, (b) => {
          if (confirm('Approve every picture shown here? Only do this after looking at them.'))
            write({action: 'picture-approve-all'}, b, (r) => `${r.approved} picture(s) approved.`);
        }),
      );
      if (page.data.moderation === 'configured')
        actions.append(
          btn(
            'Run safety filter again',
            (b) =>
              write(
                {action: 'picture-recheck'},
                b,
                (r) => `${r.approved} approved · ${r.rejected} removed · ${r.waiting} still waiting.`,
              ),
            'ghost',
          ),
        );
    }
    for (const picture of list) {
      const article = node('article', null, 'picture' + loop.bannerClass(picture));
      article.innerHTML = loop.avatar(picture, escapeHtml, {
        variant: 'admin-review-avatar',
        alt: 'Profile picture of ' + picture.username,
      });
      const name = node('h3');
      name.innerHTML = loop.nameMarkup(picture.username, picture, escapeHtml);
      const feedback = node('p', null, 'picture-feedback');
      feedback.setAttribute('role', 'status');
      feedback.setAttribute('aria-live', 'polite');
      const decide = async (approve) => {
        const controls = article.querySelectorAll('button');
        controls.forEach((b) => (b.disabled = true));
        feedback.textContent = approve ? 'Approving…' : 'Rejecting…';
        try {
          await request('/api/admin/action', {
            action: picture.reviewId
              ? approve
                ? 'picture-review-approve'
                : 'picture-review-reject'
              : approve
                ? 'picture-approve'
                : 'picture-reject',
            userId: picture.userId,
            reviewId: picture.reviewId,
          });
          feedback.textContent = approve ? 'Approved.' : 'Rejected.';
          try {
            await load();
            status.textContent = approve ? 'Picture approved.' : 'Picture rejected.';
          } catch {
            feedback.textContent = approve
              ? 'Approved. Reload the page to refresh the list.'
              : 'Rejected. Reload the page to refresh the list.';
          }
        } catch (error) {
          feedback.textContent = 'Could not ' + (approve ? 'approve' : 'reject') + ': ' + error.message;
          controls.forEach((b) => (b.disabled = false));
        }
      };
      article.append(
        name,
        ...(picture.reviewId ? [node('p', 'Manual review requested', 'muted small')] : []),
        btn('Approve', () => decide(true)),
        btn(
          'Reject',
          () => {
            if (
              confirm(
                picture.reviewId
                  ? 'Reject this request? The current picture will remain unchanged.'
                  : 'Delete this profile picture?',
              )
            )
              decide(false);
          },
          'ghost danger',
        ),
        feedback,
      );
      box.append(article);
    }
    if (!list.length) box.append(node('p', 'No pictures waiting', 'muted empty'));
  }

  const reportsOnly = !document.querySelector('#pictures');
  function reports() {
    const box = document.querySelector('#reports'),
      actions = document.querySelector('#report-actions');
    const all = page.data.reports || [];
    actions.replaceChildren();
    const ids = all.filter(r => r.category !== 'Copyright').map(r => r.id);
    if (ids.length && page.data.pages)
      actions.append(btn('Delete bugs on this page (' + ids.length + ')', b => {
        if (confirm('Permanently delete the ' + ids.length + ' bug report(s) shown on this page? Copyright reports and other pages are kept.'))
          write({action: 'delete-report-page', ids}, b, r => fmt(r.deleted) + ' report(s) deleted.');
      }, 'ghost danger'));
    box.replaceChildren();
    const blocked = page.data.blockedMedia || [];
    // Pictures an administrator removed with ✕ in the Media pool, and pictures blocked after a copyright report.
    for (const [title, items] of [
      ['Removed from Media pool', blocked.filter((a) => a.reason === 'admin')],
      ['Blocked media (copyright)', blocked.filter((a) => a.reason !== 'admin')],
    ]) {
      if (!items.length) continue;
      const group = node('details', null, 'report');
      group.append(node('summary', title + ' (' + items.length + ')'));
      for (const asset of items) {
        const row = node('div',null,'row');
        if (asset.reason === 'admin' && /^https:\/\//.test(asset.url || '')) {
          const thumb = node('img', null, 'blocked-thumb');
          thumb.src = asset.url;
          thumb.alt = '';
          thumb.loading = 'lazy';
          row.append(thumb);
        }
        row.append(node('span', asset.title + ' · ' + asset.label + (asset.blockedAt ? ' · ' + asset.blockedAt.slice(0, 10) : '')),
          btn('Restore', b => {
            if (confirm('Restore this asset for all players?'))
              write({action:'restore-media', assetId:asset.id},b,'Restored. Reload the game after 30 seconds.');
          }));
        group.append(row);
      }
      box.append(group);
    }

    const list = all;
    for (const report of list) {
      const article = node('article', null, 'report');
      article.append(
        node('h3', report.title),
        node(
          'p',
          `${report.id} · ${report.category} · ${new Date(report.created * 1000).toISOString().slice(0, 16).replace('T', ' ')} UTC`,
          'muted small',
        ),
      );
      for (const [label, key] of [
        [report.category === 'Copyright' ? 'Asset' : 'Steps', 'steps'],
        [report.category === 'Copyright' ? 'Contact' : 'Expected', 'expected'],
        [report.category === 'Copyright' ? 'Rights claim' : 'Actual', 'actual'],
      ])
        if (report[key]) article.append(node('h4', label), node('p', report[key]));
      if (report.category === 'Copyright') {
        const asset = report.asset;
        if (!asset) article.append(node('p','File no longer in the catalogue.'));
        else {
          const link = node('a','Review original file ↗');
          link.href = asset.url;
          link.rel = 'noopener noreferrer';
          link.target = '_blank';
          article.append(link);
          if (blocked.some(a => a.id === asset.id)) article.append(node('strong','Already blocked'));
          else article.append(btn('Block after review', b => {
            if (confirm('Reviewed the claim? Block ' + asset.title + ' · ' + asset.label + ` across ${NAME}?`))
              write({action:'block-media', reportId:report.id,assetId:asset.id},b,'Blocked. Reload the game after 30 seconds.');
          },'ghost danger'));
        }
      }

      const diagnostics = Object.entries(report.diagnostics || {}).filter(([, v]) => v !== null && v !== '');
      if (diagnostics.length) {
        const details = node('details', null, 'report-diagnostics');
        details.append(node('summary', 'Device details'));
        const dl = node('dl');
        for (const [key, value] of diagnostics)
          dl.append(node('dt', key), node('dd', typeof value === 'object' ? JSON.stringify(value) : String(value)));
        details.append(dl);
        article.append(details);
      }
      if (!reportsOnly) article.append(
        btn(
          'Delete report',
          (b) => {
            if (confirm('Permanently delete this report?'))
              write({action: 'delete-report', reportId: report.id}, b, 'Report deleted.');
          },
          'ghost danger',
        ),
      );
      box.append(article);
    }
    if (!list.length) box.append(node('p', 'No reports', 'muted empty'));
  }
  // The Moderation tab shows how many pictures and reports wait for an administrator.
  function moderationCount() {
    const waiting = (page.data.pictures || []).length,
      reported = page.data.pages?.reports.all ?? (page.data.reports || []).length,
      badge = document.querySelector('#moderation-count');
    badge.hidden = !(waiting + reported);
    badge.textContent = fmt(waiting + reported);
    badge.closest('[role="tab"]').title = `${fmt(waiting)} picture(s) waiting · ${fmt(reported)} report(s)`;
  }
  function filterState() {
    const filter = document.querySelector('#filter-state');
    filter.className = 'filter-state ' + (page.data.moderation === 'configured' ? 'ok' : 'warn');
    filter.textContent =
      page.data.moderation === 'configured'
        ? '✓ Automatic picture safety filter is configured (OpenAI moderation). New pictures are checked on upload.'
        : '⚠ The automatic picture safety filter is NOT configured. Every new profile picture waits here until you approve it, so nobody else can see it yet. Add the OPENAI_API_KEY secret to the Supabase Edge Function to check pictures automatically.';
  }
  function tools(player, tools, danger) {
    if (player.pictureStatus) {
      if (player.pictureStatus !== 'approved')
        tools.append(
          btn(
            'Approve picture',
            (b) => write({action: 'picture-approve', userId: player.id}, b, 'Picture approved.'),
            'ghost',
          ),
        );
      danger.append(
        btn(
          'Delete picture',
          (b) => {
            if (confirm('Delete this profile picture?'))
              write({action: 'remove-picture', userId: player.id}, b, 'Picture deleted.');
          },
          'ghost danger',
        ),
      );
    }
  }
  if (reportsOnly) return {
    render() { reports(); moderationCount(); },
    stats: () => [['Reports', page.data.pages?.reports.all ?? 0]],
    actions: {'delete-report-page': 'deleted visible bug reports'},
  };
  return {
    tools,
    render() {
      filterState();
      pictures();
      reports();
      moderationCount();
    },
    stats: () => [['Pictures waiting', (page.data.pictures || []).length], ['Reports', page.data.pages?.reports.all ?? page.data.reports.length]],
    column: {label: 'Picture', cell: ({pictureStatus = 'none'}) => [PICTURE[pictureStatus || 'none'] || pictureStatus, 'pill pic-' + (pictureStatus || 'none')]},
    actions: {
      'remove-picture': 'deleted picture',
      'picture-approve': 'approved picture',
      'picture-reject': 'rejected picture',
      'picture-review-approve': 'approved picture',
      'picture-review-reject': 'rejected picture request',
      'picture-approve-all': 'approved all pictures',
      'picture-recheck': 're-ran the safety filter',
      'block-media': 'blocked reported media',
      'hide-media': 'removed a Media pool picture',
      'restore-media': 'restored media',
      'delete-report': 'deleted a bug report',
      'delete-reports': 'deleted all bug reports',
      'delete-report-page': 'deleted visible bug reports',
    },
  };
}
