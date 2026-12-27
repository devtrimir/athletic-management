import type { PageOrientation, PrintOptions } from './print-options';
import type { Translate } from './types';

function optionTitle(title: string): string {
    return `
        <label class="print-option">
            <span class="option-title">${title}:</span>
        </label>`;
}

function sectionCheckbox(
    section: string,
    label: string,
    isChecked: boolean,
): string {
    return `
        <label class="print-option">
            <input
                type="checkbox"
                id="toggle-section-${section.replace('_', '-')}"
                data-print-toggle="${section}"
                ${isChecked ? 'checked' : ''}
            />
            <span>${label}</span>
        </label>`;
}

function orientationRadio(
    orientation: PageOrientation,
    label: string,
    isChecked: boolean,
): string {
    return `
        <label class="print-option">
            <input
                type="radio"
                name="print-orientation"
                data-print-orientation="${orientation}"
                ${isChecked ? 'checked' : ''}
            />
            <span>${label}</span>
        </label>`;
}

function sectionControls(
    options: PrintOptions,
    hasRemovedPlayers: boolean,
    t: Translate,
): string {
    const removedCheckbox = hasRemovedPlayers
        ? sectionCheckbox('removed', t('Removed players'), options.showRemoved)
        : '';

    return `
        ${optionTitle(t('Sections'))}
        ${sectionCheckbox('all', t('Active players'), options.showAll)}
        ${sectionCheckbox('gd', t('GD players'), options.showGd)}
        ${sectionCheckbox('sport_quota', t('Sport quota players'), options.showSportQuota)}
        ${sectionCheckbox('coaches', t('Coaches'), options.showCoaches)}
        ${removedCheckbox}`;
}

/** Screen-only controls above the document. The summary report has no sections to choose. */
export function printToolbar(
    options: PrintOptions,
    hasRemovedPlayers: boolean,
    t: Translate,
): string {
    const { isSummaryReport, orientation } = options;
    const sections = isSummaryReport
        ? ''
        : sectionControls(options, hasRemovedPlayers, t);

    return `
        <div class="print-toolbar">
            <div class="print-controls">
                ${sections}
                ${optionTitle(t('Page orientation'))}
                ${orientationRadio('portrait', t('Portrait'), orientation === 'portrait')}
                ${orientationRadio('landscape', t('Landscape'), orientation === 'landscape')}
            </div>
            <button type="button" class="print-button" id="team-print-btn">${t('Print')}</button>
            <button type="button" class="print-button print-button-secondary" id="team-print-back-btn">${t('Back')}</button>
        </div>`;
}
