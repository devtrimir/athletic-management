import { genderLabel } from '@/lib/coach';
import { formatDate } from '@/lib/dates';
import { printRow } from '@/lib/print-window';
import type { RankOption } from '@/lib/ranks';
import { resolveRankLabel } from '@/lib/ranks';
import { playableSportDetails, postingLocation } from './helpers';
import type { MemberPreview } from './types';

type Translate = (key: string) => string;

const PRINT_STYLES = `        body{font-family:Arial,sans-serif;padding:16px;font-size:11px;line-height:1.35;color:#111}
        h1{font-size:15px;margin:0 0 2px}
        h2{font-size:10px;font-weight:bold;text-transform:uppercase;letter-spacing:.04em;color:#555;margin:10px 0 4px;border-bottom:1px solid #ddd;padding-bottom:2px}
        .header{border-bottom:2px solid #333;padding-bottom:8px;margin-bottom:4px}
        .meta{font-size:10px;color:#555;font-family:monospace}
        .row{display:grid;grid-template-columns:132px 1fr;gap:4px;padding:1px 0}
        .label{color:#555}.val{font-weight:500}
        table{width:100%;border-collapse:collapse;margin-top:4px}
        th{background:#f0f0f0;text-align:left;padding:3px 6px;font-size:10px;border:1px solid #ccc}
        td{padding:3px 6px;border:1px solid #ccc;font-size:10px;vertical-align:top}
        @media print{@page{margin:1cm}}`;

/** A numbered table with its heading; prints nothing when there are no rows. */
function historyTable(
    title: string,
    headings: string[],
    rows: string[],
): string {
    if (rows.length === 0) {
        return '';
    }

    const headingCells = headings.map((h) => `<th>${h}</th>`).join('');

    return `<h2>${title}</h2>
    <table><thead><tr>${headingCells}</tr></thead>
    <tbody>${rows.join('')}</tbody></table>`;
}

function playableSportsHtml(data: MemberPreview, t: Translate): string {
    if (data.playable_sports.length === 0) {
        return '';
    }

    const rows = data.playable_sports
        .map((sport) => printRow(sport.name, playableSportDetails(sport)))
        .join('');

    return `<div class="section"><h2>${t('Playable sports')}</h2>${rows}</div>`;
}

export function buildPrintHtml(
    data: MemberPreview,
    t: Translate,
    ranks: RankOption[],
    locale: string,
): string {
    const statusRows = data.status_history.map(
        (h, index) =>
            `<tr><td>${index + 1}</td><td>${formatDate(h.effective_on, '—')}</td><td>${t(h.status)}</td><td>${h.reason ?? '—'}</td></tr>`,
    );

    const teamRows = data.team_history.map(
        (th, index) =>
            `<tr><td>${index + 1}</td><td>${th.team_name ?? '—'}</td><td>${th.session_name ?? '—'}</td><td>${t(th.role)}</td><td>${formatDate(th.joined_on, '—')}</td><td>${formatDate(th.left_on, t('Present'))}</td></tr>`,
    );

    const achievementRows = data.achievements.map(
        (a, index) =>
            `<tr><td>${index + 1}</td><td>${t(a.level)}</td><td>${a.competition_details}</td><td>${a.event ?? '—'}</td><td>${a.medal_type ? t(a.medal_type) : '—'}</td><td>${formatDate(a.event_date, '—')}</td></tr>`,
    );

    return `<!DOCTYPE html><html><head>
    <meta charset="utf-8"><title>${data.full_name}</title>
    <style>
${PRINT_STYLES}
    </style>
    </head><body>
    <div class="header">
        <h1>${data.full_name}</h1>
        <span class="meta">${data.pno ? data.pno + ' · ' : ''}${t(data.current_status)}</span>
    </div>
    <h2>${t('Personal')}</h2>
    ${printRow(t("Father's name"), data.father_name)}
    ${printRow(t('Date of birth'), formatDate(data.dob))}
    ${printRow(t('Gender'), genderLabel(data.gender, t) || null)}
    ${printRow(t('Blood group'), data.blood_group)}
    ${printRow(t('Caste'), data.caste)}
    ${printRow(t('Mobile'), data.mobile)}
    ${printRow(t('Home district'), data.home_district?.name)}
    <h2>${t('Service')}</h2>
    ${printRow(t('Rank'), data.rank ? resolveRankLabel(data.rank, ranks, locale) : null)}
    ${printRow(t('Posting'), postingLocation(data))}
    ${printRow(t('Joining date'), formatDate(data.joining_date))}
    ${printRow(t('Promotion date'), formatDate(data.promotion_date))}
    ${printRow(t('Initial rank'), data.initial_rank ? resolveRankLabel(data.initial_rank, ranks, locale) : null)}
    ${printRow(t('Sport'), data.sport?.name)}
    ${playableSportsHtml(data, t)}
    ${printRow(t('Home address'), data.home_address)}
    ${printRow(t('Other notes'), data.other_notes)}
    ${printRow(t('Player level'), data.player_level ? t(data.player_level) : null)}
    ${printRow(t('Player category'), data.player_category ? t(data.player_category) : null)}
    ${printRow(t('Team since'), data.team_since)}
    ${historyTable(t('Status history'), [t('S.No.'), t('Date'), t('Status'), t('Reason')], statusRows)}
    ${historyTable(t('Team history'), [t('S.No.'), t('Team'), t('Session'), t('Role'), t('Joined'), t('Left')], teamRows)}
    ${historyTable(t('Achievements'), [t('S.No.'), t('Level'), t('Competition'), t('Event'), t('Medal'), t('Date')], achievementRows)}
    </body></html>`;
}
