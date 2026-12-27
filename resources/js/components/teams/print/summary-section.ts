import { escapeHtml } from '@/lib/escape-html';
import type { PrintTeam, TeamPrintReport, Translate } from './types';

/** One word per line keeps the number columns narrow. */
function stackedHeader(label: string, t: Translate): string {
    const words = t(label).split(/\s+/).map(escapeHtml).join('<br>');

    return `<th class="summary-num">${words}</th>`;
}

function summaryRow(team: PrintTeam, index: number): string {
    const counts = [
        team.men_players_count,
        team.men_gd_players_count,
        team.men_non_gd_players_count,
        team.women_players_count,
        team.women_gd_players_count,
        team.women_non_gd_players_count,
        team.players_count,
        team.coaches_count,
        team.captains_count,
        team.reserves_count,
    ];
    const countCells = counts
        .map((count) => `<td class="summary-num">${count ?? 0}</td>`)
        .join('');

    return `
        <tr>
            <td class="summary-num">${index + 1}</td>
            <td class="summary-team">${escapeHtml(team.name)}</td>
            <td class="summary-text">${escapeHtml(team.sport?.name)}</td>
            <td class="summary-text">${escapeHtml(team.current_incharge_name)}</td>
            ${countCells}
        </tr>`;
}

/** The sankhyatmak report: one line of player and coach counts per team. */
export function summarySection(
    reports: TeamPrintReport[],
    t: Translate,
): string {
    const rows = reports
        .map((report, index) => summaryRow(report.team, index))
        .join('');
    const emptyRow = `<tr><td colspan="14" class="muted">${t('No teams found.')}</td></tr>`;

    return `
        <section class="sheet">
            <h2>${escapeHtml(t('Summary'))}</h2>
            <div class="table-wrap">
                <table class="summary-table">
                    <thead>
                        <tr>
                            <th class="summary-num" rowspan="2">${t('S.No.')}</th>
                            <th class="summary-team" rowspan="2">${t('Team')}</th>
                            <th class="summary-text" rowspan="2">${t('Sport')}</th>
                            <th class="summary-text" rowspan="2">${t('Team prabhari')}</th>
                            <th class="summary-num" colspan="3">${t('Skilled players')}</th>
                            <th class="summary-num" colspan="3">${t('General players')}</th>
                            <th class="summary-num" rowspan="2">${t('Players')}</th>
                            <th class="summary-num" rowspan="2">${t('Coaches')}</th>
                            <th class="summary-num" rowspan="2">${t('Captains')}</th>
                            <th class="summary-num" rowspan="2">${t('Reserves')}</th>
                        </tr>
                        <tr>
                            ${stackedHeader('Men', t)}
                            ${stackedHeader('Men GD', t)}
                            ${stackedHeader('Men Sports Quota', t)}
                            ${stackedHeader('Women', t)}
                            ${stackedHeader('Women GD', t)}
                            ${stackedHeader('Women Sports Quota', t)}
                        </tr>
                    </thead>
                    <tbody>${rows || emptyRow}</tbody>
                </table>
            </div>
        </section>`;
}
