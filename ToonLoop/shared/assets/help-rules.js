// The rules dialog: one category in a game, or all of them with the modes.
import {localize, t} from '../../assets/i18n.js';

export function helpRules({button, esc}, exactText, {category, rules, level, mode}) {
  const exact = '<p>' + t(exactText) + '</p>';
  return `<div class="dialog-head"><h2 id="dialog-title">${category ? esc(localize(category.name)) : t('help.title')}</h2>${button('close-dialog', '×', '', 'aria-label="Close dialog"')}</div><div class="help-copy">${
    category
      ? `<ul>${rules}</ul>${exact}${level}<p>${mode}</p><p>${button('help-all', 'All rules', 'btn ghost small')}</p>`
      : `<h3>${t('infinity.help.scoring')}</h3><ul>${rules}</ul>${exact}${level}<h3>${t('ui.modes')}</h3><p><strong>${t('ui.daily.3')}</strong> ${t('ui.the.same.quiz.for.everyone.reset')}</p><p><strong>${t('ui.infinity.2')}</strong> ${t('infinity.help.round')}</p><p><strong>${t('ui.category.loop')}</strong> ${t('ui.only.one.category.three.questions.per')}</p><p>${t('ui.infinity.and.category.loops.need.no')}</p>`
  }</div>`;
}
