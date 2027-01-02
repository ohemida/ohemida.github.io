import {catalogueAssets} from './media-rights.js';
import {t, localize} from '../../assets/i18n.js';

export function copyrightForm(ctx) {
  const {button,esc} = ctx;
  let active = false, entryId = '', assetId = '', busy = false, receipt = '', message = '';
  let reason = '', contact = '', affirmed = false;
  const entries = () => ctx.catalogue()?.anime || [];
  const selected = () => entries().find(a => a.id === entryId);
  const title = a => a.englishTitle || a.title;
  const assets = () => selected() ? catalogueAssets(selected()) : [];
  function open(id = '') {
    active = true;
    entryId = id;
    assetId = reason = contact = receipt = message = '';
    affirmed = false;
    ctx.go('bug-report');
  }
  function options() {
    return `<option value="">${t('ui.select.a.file')}</option>` + assets().map(a =>
      `<option value="${esc(a.id)}" ${assetId === a.id ? 'selected' : ''}>${esc(a.label)}</option>`).join('');
  }
  function view() {
    if (receipt) return `<section class="panel report-success" role="status"><h2>${t('ui.copyright.report.received')}</h2><p>${t('ui.reference.an.administrator.will.review.the', {receipt: esc(receipt)})}</p>${button('library','Media pool','btn secondary')}</section>`;
    return `<section class="report-heading"><h1>${t('ui.report.copyright.infringement')}</h1><p>${t('ui.choose.the.exact.file.for.review')}</p></section>
    <div class="report-layout"><form class="report-form panel" data-bug-report>
      ${message ? '<p class="media-error" role="alert">'+esc(localize(message))+'</p>' : ''}
      <div class="field"><label for="rights-entry">${t('ui.title')}</label><select required name="entry" id="rights-entry"><option value="">${t('ui.choose.a.title')}</option>${[...entries()].sort((a,b)=>title(a).localeCompare(title(b))).map(a=>`<option value="${esc(a.id)}" ${entryId===a.id?'selected':''}>${esc(title(a))} · ${esc(a.year || a.id)}</option>`).join('')}</select></div>
      <div class="field"><label for="rights-asset">${t('ui.image.audio.or.video')}</label><select id="rights-asset" required name="asset">${options()}</select></div>
      <p class="muted" id="rights-file"></p>
      <div class="field"><label for="rights-info">${t('ui.original.work.and.reason.for.your')}</label><textarea id="rights-info" name="reason" minlength="10" maxlength="2800" rows="5" required placeholder="${t('ui.identify.the.work.your.rights.and')}">${esc(reason)}</textarea></div>
      <div class="field"><label for="rights-contact">${t('ui.name.and.contact.email.for.a')}</label><input id="rights-contact" name="contact" maxlength="250" pattern=".*[^\\s@]+@[^\\s@]+[.][^\\s@]+.*" title="${t('ui.include.a.contact.email.address')}" required value="${esc(contact)}"></div>
      <label class="appearance-check"><input type="checkbox" name="affirm" required ${affirmed?'checked':''}><span>${t('ui.i.believe.in.good.faith.that')}</span></label>
      <button class="btn" type="submit" ${busy?'disabled':''}>${busy?t('ui.sending'):t('ui.send.for.review')}</button>
    </form><aside class="report-notes"><h2>${t('ui.what.happens.next')}</h2><p>${t('ui.only.administrators.review.this.form.your')}</p><p>${t('ui.for.anything.outside.the.catalogue.contact')} <a href="mailto:contact@dailyloops.net">contact@dailyloops.net</a>.</p>${button('privacy','Privacy policy','btn secondary small')}</aside></div>`;
  }
  function input(target) {
    if (target.name === 'entry') {
      entryId = target.value;
      assetId = '';
      target.form.elements.asset.innerHTML = options();
    }
    if (target.name === 'asset') assetId = target.value;
    if (target.name === 'reason') reason = target.value;
    if (target.name === 'contact') contact = target.value;
    if (target.name === 'affirm') affirmed = target.checked;
    if (['entry','asset'].includes(target.name)) {
      const file = document.getElementById('rights-file');
      const asset = assets().find(a => a.id === assetId);
      file.replaceChildren();
      if (asset) {
        const a = document.createElement('a');
        a.href = asset.url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = t('ui.check.selected.file');
        file.append(a);
      }
    }
  }
  async function submit(form) {
    if (busy || !form.reportValidity()) return;
    const asset = assets().find(a => a.id === assetId);
    if (!asset || !affirmed) return;
    busy = true;
    message = '';
    const data = {category:'Copyright',entryId,assetId,actual:reason.trim(),expected:contact.trim(),affirmed};
    ctx.render();
    try {
      const result = await ctx.api('/api/bugs',data);
      receipt = result.id;
      contact = reason = '';
    } catch (e) { message = e.message; }
    finally { busy = false; if (ctx.getView()==='bug-report') ctx.render(); }
  }
  return {open,view,input,submit, close(){active=false;}, get active(){return active;}};
}
