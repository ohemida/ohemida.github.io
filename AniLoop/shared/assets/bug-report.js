import {copyrightForm} from './copyright-report.js';
import {LOOP, REPORT_CATEGORIES} from '../../assets/loop.js';
import {t, localize} from '../../assets/i18n.js';
export function createBugReport(ctx) {
  const {esc, button} = ctx;
  const rights = copyrightForm(ctx);
  let draft = {title: '', category: 'General', steps: '', expected: '', actual: '', includeDiagnostics: false},
    busy = false,
    error = '',
    receipt = '',
    source = 'home';
  function diagnostics() {
    const r = document.documentElement;
    return {
      appVersion: 'appearance-reports-v1',
      browser: navigator.userAgent.slice(0, 500),
      viewport: `${innerWidth} × ${innerHeight} · ${devicePixelRatio}×`,
      theme: r.dataset.theme || 'original',
      background: r.dataset.background || 'none',
      page: source,
    };
  }
  function payload() {
    return {
      title: draft.title,
      category: draft.category,
      steps: draft.steps,
      expected: draft.expected,
      actual: draft.actual,
      diagnostics: draft.includeDiagnostics ? diagnostics() : {},
    };
  }
  function view() {
    if (rights.active) return rights.view();
    const field = (key, label, placeholder, min, max) =>
      `<div class="field"><label for="bug-${key}">${label}</label>${key === 'title' ? `<input id="bug-${key}" name="${key}" value="${esc(draft[key])}" minlength="${min}" maxlength="${max}" required placeholder="${placeholder}">` : `<textarea id="bug-${key}" name="${key}" rows="${key === 'steps' ? 5 : 3}" minlength="${min}" maxlength="${max}" ${min ? 'required' : ''} placeholder="${placeholder}">${esc(draft[key])}</textarea>`}</div>`;
    return `<section class="report-heading"><h1>${t('bug')}</h1></section><div class="report-layout"><form data-bug-report class="report-form panel">${receipt ? `<div class="report-success" role="status"><h2>${t('ui.report.saved')}</h2><p>${t('ui.reference')} <strong>${esc(receipt)}</strong></p>${button('bug:new', 'Write another report', 'btn secondary small')}</div>` : `${error ? `<p class="media-error" role="alert">${esc(localize(error))}</p>` : ''}${field('title', t('ui.short.description'), t('ui.for.example.opening.video.stays.on'), 5, 120)}<div class="field"><label for="bug-category">${t('ui.where.did.it.happen')}</label><select id="bug-category" name="category">${REPORT_CATEGORIES.map((c) => `<option value="${c}" ${draft.category === c ? 'selected' : ''}>${localize(c)}</option>`).join('')}</select></div>${field('steps', t('ui.steps.to.reproduce'), t('ui.what.did.you.click.or.enter'), 10, 3000)}${field('expected', t('ui.what.did.you.expect.optional'), t('ui.what.should.have.happened'), 0, 2000)}${field('actual', t('ui.what.happened.instead'), t('ui.describe.the.issue.and.any.error'), 10, 3000)}<label class="appearance-check"><input name="includeDiagnostics" type="checkbox" ${draft.includeDiagnostics ? 'checked' : ''}><span>${t('ui.include.browser.and.display.details')}<small>${t('ui.preview.the.exact.details.below.no')}</small></span></label><details class="report-diagnostics"><summary>${t('ui.preview.diagnostic.details')}</summary><pre id="bug-diagnostics">${esc(JSON.stringify(draft.includeDiagnostics ? diagnostics() : {}, null, 2))}</pre></details><div class="report-actions"><button type="submit" class="btn" ${busy ? 'disabled' : ''}>${busy ? t('ui.saving.report') : t('ui.send.bug.report')}</button>${button('bug:download', 'Download copy', 'btn secondary')}</div>`}</form><aside class="report-notes"><h2>${t('ui.a.useful.report.helps.us.replay')}</h2><p>${t('ui.include.the.game.category.what.you')}</p><p>${t('ui.please.leave.out.passwords.and.personal')}</p><div><strong>${t('ui.no.account.needed')}</strong></div>${button('theme-picker', 'Open themes & backgrounds', 'btn secondary small')}</aside></div>`;
  }
  function input(target) {
    if (rights.active && target.closest('[data-bug-report]')) return rights.input(target);
    if (!target.closest('[data-bug-report]') || !(target.name in draft)) return;
    draft[target.name] = target.type === 'checkbox' ? target.checked : target.value;
    const preview = document.querySelector('#bug-diagnostics');
    if (preview) preview.textContent = JSON.stringify(draft.includeDiagnostics ? diagnostics() : {}, null, 2);
  }
  async function submit(form) {
    if (rights.active) return rights.submit(form);
    if (busy || !form.reportValidity()) return;
    busy = true;
    error = '';
    ctx.render();
    try {
      const result = await ctx.api('/api/bugs', payload());
      receipt = result.id;
    } catch (cause) {
      error = localize(cause.message) + ' ' + t('ui.your.draft.is.still.here.you');
    } finally {
      busy = false;
      if (ctx.getView() === 'bug-report') ctx.render();
    }
  }
  function action(name) {
    if (name.startsWith('copyright:')) { rights.open(name.slice(10)); return true; }
    if (name === 'bug-report') {
      rights.close();
      if (ctx.getView() !== 'bug-report') source = ctx.getView();
      ctx.go('bug-report');
      return true;
    }
    if (name === 'bug:new') {
      receipt = '';
      error = '';
      draft = {title: '', category: 'General', steps: '', expected: '', actual: '', includeDiagnostics: false};
      ctx.render();
      return true;
    }
    if (name === 'bug:download') {
      const url = URL.createObjectURL(new Blob([JSON.stringify(payload(), null, 2)], {type: 'application/json'})),
        a = document.createElement('a');
      a.href = url;
      a.download = `${LOOP}-bug-report.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return true;
    }
    return false;
  }
  /** Opens the form already filled in, e.g. from "Wrong picture?" under an answered question. */
  function report(fields) {
    rights.close();
    if (ctx.getView() !== 'bug-report') source = ctx.getView();
    receipt = '';
    error = '';
    draft = {title: '', category: 'General', steps: '', expected: '', actual: '', includeDiagnostics: false, ...fields};
    ctx.go('bug-report');
  }
  return {view, action, input, submit, report};
}
