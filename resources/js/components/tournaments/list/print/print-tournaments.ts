import { formatDateRange } from '@/lib/dates';
import { escapeHtml } from '@/lib/escape-html';
import { tournamentStatus } from '../../tournament-status';
import { tournamentSports } from '../types';
import type { ListedTournament } from '../types';
import { PRINT_STYLES } from './print-styles';

type Translate = (key: string) => string;

const COLUMNS = [
    { label: 'S.No.', width: 4 },
    { label: 'Tournament', width: 13 },
    { label: 'Tier', width: 8 },
    { label: 'Sports', width: 13 },
    { label: 'Venue / Date / Status', width: 20 },
    { label: 'Activity', width: 12 },
    { label: 'Gold', width: 5 },
    { label: 'Silver', width: 5 },
    { label: 'Bronze', width: 5 },
    { label: 'Merit', width: 5 },
    { label: 'Medals', width: 10 },
];

/** Opens the list in a new tab, which prints itself once the logo has loaded. */
export function printTournaments(
    tournaments: ListedTournament[],
    organisationName: string,
    t: Translate,
): void {
    const printWindow = window.open('', '_blank');

    if (!printWindow) {
        return;
    }

    printWindow.document.write(printDocument(tournaments, organisationName, t));
    printWindow.document.close();
}

function text(value: string | number | null | undefined): string {
    return escapeHtml(String(value ?? '—'));
}

function printDocument(
    tournaments: ListedTournament[],
    organisationName: string,
    t: Translate,
): string {
    const title = text(t('Tournaments'));
    const widths = COLUMNS.map(({ width }) => `<col style="width:${width}%">`);
    const headings = COLUMNS.map(({ label }) => `<th>${text(t(label))}</th>`);
    const rows = tournaments.map((tournament, index) =>
        tournamentRow(tournament, index + 1, t),
    );
    const emptyRow = `<tr><td colspan="${COLUMNS.length}">${text(t('No tournaments to print.'))}</td></tr>`;

    return `<!DOCTYPE html><html><head><meta charset="utf-8">
        <title>${title}</title>
        <style>${PRINT_STYLES}</style></head><body>
        <img class="watermark" src="/logo.jpg" alt="">
        <div class="print-content">
            ${letterhead(organisationName, t)}
            <h2>${title}</h2>
            <table>
                <colgroup>${widths.join('')}</colgroup>
                <thead><tr>${headings.join('')}</tr></thead>
                <tbody>${rows.join('') || emptyRow}</tbody>
            </table>
        </div>
        <script>window.onload=function(){window.print();}</script>
    </body></html>`;
}

function letterhead(organisationName: string, t: Translate): string {
    return `<div class="letterhead">
        <img class="letterhead-logo" src="/logo.jpg" alt="${text(organisationName)}">
        <div class="letterhead-body">
            <h1>${text(organisationName)}</h1>
            <p>${text(t('Tournament Listing'))}</p>
            <p>${text(t('Official print preview'))}</p>
        </div>
        <div class="letterhead-spacer" aria-hidden="true"></div>
    </div>`;
}

function tournamentRow(
    tournament: ListedTournament,
    serial: number,
    t: Translate,
): string {
    const { date_from: from, date_to: to } = tournament;
    const details = detailsTable([
        [t('Venue'), tournament.venue],
        [t('Date'), formatDateRange(from, to)],
        [t('Status'), tournamentStatus(tournament, t)],
    ]);
    const activity = detailsTable([
        [t('Events'), tournament.events_count],
        [t('Participants'), tournament.participants_count],
    ]);

    return `<tr>
        <td class="num">${serial}</td>
        <td>${text(tournament.name)}</td>
        <td>${text(tournament.tier?.label)}</td>
        <td>${sportsCell(tournament)}</td>
        <td>${details}</td>
        <td>${activity}</td>
        <td class="num medal">${text(tournament.gold_medals_count)}</td>
        <td class="num medal">${text(tournament.silver_medals_count)}</td>
        <td class="num medal">${text(tournament.bronze_medals_count)}</td>
        <td class="num medal">${text(tournament.merit_medals_count)}</td>
        <td class="num medal">${text(tournament.medals_count)}</td>
    </tr>`;
}

function detailsTable(
    details: [label: string, value: string | number | null][],
): string {
    const rows = details.map(
        ([label, value]) =>
            `<tr><th>${text(label)}</th><td>${text(value)}</td></tr>`,
    );

    return `<table class="sub-table">${rows.join('')}</table>`;
}

/** Several sports get a numbered table of their own. */
function sportsCell(tournament: ListedTournament): string {
    const sports = tournamentSports(tournament);

    if (sports.length <= 1) {
        return text(sports[0]?.name);
    }

    const rows = sports.map(
        ({ name }, index) =>
            `<tr><td class="sno">${index + 1}</td><td>${text(name)}</td></tr>`,
    );

    return `<table class="sub-table sports-sub-table">${rows.join('')}</table>`;
}
