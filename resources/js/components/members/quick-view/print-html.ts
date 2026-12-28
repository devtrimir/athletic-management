import { formatDate } from '@/lib/dates';
import { escapeHtml } from '@/lib/escape-html';
import { genderLabel } from '@/lib/gender';
import { printRow, printTable, printTableRow } from '@/lib/print-window';
import type { RankOption } from '@/lib/ranks';
import { resolveRankLabel } from '@/lib/ranks';
import { statusLabel } from '@/lib/service-status';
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
    const statusRows = data.status_history.map((entry, index) =>
        printTableRow([
            String(index + 1),
            formatDate(entry.effective_on, '—'),
            statusLabel(entry.status, t),
            entry.reason ?? '—',
        ]),
    );

    const teamRows = data.team_history.map((entry, index) =>
        printTableRow([
            String(index + 1),
            entry.team_name ?? '—',
            entry.session_name ?? '—',
            t(entry.role),
            formatDate(entry.joined_on, '—'),
            formatDate(entry.left_on, t('Present')),
        ]),
    );

    const achievementRows = data.achievements.map((achievement, index) =>
        printTableRow([
            String(index + 1),
            t(achievement.level),
            achievement.competition_details,
            achievement.event ?? '—',
            achievement.medal_type ? t(achievement.medal_type) : '—',
            formatDate(achievement.event_date, '—'),
        ]),
    );

    return `<!DOCTYPE html><html><head>
    <meta charset="utf-8"><title>${escapeHtml(data.full_name)}</title>
    <style>
${PRINT_STYLES}
    </style>
    </head><body>
    <div class="header">
        <h1>${escapeHtml(data.full_name)}</h1>
        <span class="meta">${data.pno ? escapeHtml(data.pno) + ' · ' : ''}${escapeHtml(statusLabel(data.current_status, t))}</span>
    </div>
    <h2>${t('Personal')}</h2>
    ${printRow(t("Father's name"), data.father_name)}
    ${printRow(t('Date of birth'), formatDate(data.dob))}
    ${printRow(t('Gender'), genderLabel(data.gender, t) || null)}
    ${printRow(t('Blood group'), data.blood_group)}
    ${printRow(t('Caste'), data.caste)}
    ${printRow(t('Mobile'), data.mobile)}
    ${printRow(t('Email'), data.email)}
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
    ${printTable(t('Status history'), [t('S.No.'), t('Date'), t('Status'), t('Reason')], statusRows)}
    ${printTable(t('Team history'), [t('S.No.'), t('Team'), t('Session'), t('Role'), t('Joined'), t('Left')], teamRows)}
    ${printTable(t('Achievements'), [t('S.No.'), t('Level'), t('Competition'), t('Event'), t('Medal'), t('Date')], achievementRows)}
    </body></html>`;
}
