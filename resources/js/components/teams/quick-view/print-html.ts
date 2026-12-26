import { escapeHtml } from '@/lib/escape-html';
import { printRow, printTable } from '@/lib/print-window';
import { playerNameWithRank } from './player-name';
import type { TeamPreview } from './types';

type Translate = (key: string) => string;

const PRINT_STYLES = `
        body{font-family:Arial,sans-serif;padding:20px;font-size:13px;color:#111}
        h1{font-size:18px;margin:0 0 2px}
        h2{font-size:12px;font-weight:bold;text-transform:uppercase;letter-spacing:.05em;color:#555;margin:14px 0 4px;border-bottom:1px solid #ddd;padding-bottom:2px}
        .header{border-bottom:2px solid #333;padding-bottom:10px;margin-bottom:4px}
        .row{display:grid;grid-template-columns:150px 1fr;gap:4px;padding:1px 0}
        .label{color:#555}.val{font-weight:500}
        table{width:100%;border-collapse:collapse;margin-top:4px}
        th{background:#f0f0f0;text-align:left;padding:4px 8px;font-size:12px;border:1px solid #ccc}
        td{padding:4px 8px;border:1px solid #ccc;font-size:12px}
        .mono{font-family:monospace}
        @media print{@page{margin:1cm}}
    `;

function playersTable(data: TeamPreview, t: Translate, locale: string): string {
    const rows = data.members.map(
        (player) =>
            `<tr><td class="mono">${escapeHtml(player.pno ?? '—')}</td><td>${escapeHtml(playerNameWithRank(player, data.ranks, locale))}</td><td>${escapeHtml(t(player.role))}</td><td>${escapeHtml(player.session_name ?? '—')}</td></tr>`,
    );

    return printTable(
        `${t('Players')} (${rows.length})`,
        [t('PNO'), t('Name'), t('Role'), t('Session')],
        rows,
    );
}

function coachesTable(data: TeamPreview, t: Translate): string {
    const rows = data.coaches.map(
        (coach) =>
            `<tr><td>${escapeHtml(coach.full_name ?? '—')}</td><td class="mono">${escapeHtml(coach.pno ?? '—')}</td><td>${escapeHtml(t(coach.role))}</td><td>${escapeHtml(coach.session_name ?? '—')}</td></tr>`,
    );

    return printTable(
        `${t('Coaches')} (${rows.length})`,
        [t('Name'), t('PNO'), t('Role'), t('Session')],
        rows,
    );
}

export function buildPrintHtml(
    data: TeamPreview,
    t: Translate,
    locale: string,
): string {
    return `<!DOCTYPE html><html><head>
    <meta charset="utf-8"><title>${escapeHtml(data.name)}</title>
    <style>${PRINT_STYLES}</style></head><body>
    <div class="header">
        <h1>${escapeHtml(data.name)}</h1>
    </div>
    <h2>${t('Team info')}</h2>
    ${printRow(t('Sport'), data.sport?.name)}
    ${printRow(t('Session'), data.session?.name)}
    ${printRow(t('Location'), data.location_label)}
    ${printRow(t('Status'), data.is_active ? t('Active') : t('Inactive'))}
    ${printRow(t('In-charge'), data.in_charge)}
    ${playersTable(data, t, locale)}
    ${coachesTable(data, t)}
    </body></html>`;
}
