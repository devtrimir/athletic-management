import { downloadCsv } from '@/lib/csv';
import { formatDate } from '@/lib/dates';
import { escapeHtml } from '@/lib/escape-html';
import type { MedalType } from '@/lib/medals';
import { printInNewWindow } from '@/lib/print-window';
import type { RankOption } from '@/lib/ranks';
import { resolveRankLabel } from '@/lib/ranks';
import type { MedalRow } from '../types';

type Translate = (key: string) => string;

const HEADINGS = [
    'Medal',
    'Name',
    'PNO',
    'Rank',
    'Posting',
    'Sport',
    'Event',
    'Tournament',
    'Session',
    'Date',
    'Position',
    'Remarks',
];

const PRINT_MEDAL_COLORS: Record<MedalType, string> = {
    GOLD: '#ca8a04',
    SILVER: '#64748b',
    BRONZE: '#c2410c',
    MERIT: '#2563eb',
};

const PRINT_STYLES = `
    body { font-family: Arial, sans-serif; font-size: 12px; margin: 20px; }
    h2 { font-size: 15px; margin-bottom: 4px; }
    p.sub { color: #666; font-size: 11px; margin-bottom: 16px; }
    table { width: 100%; border-collapse: collapse; }
    th { background: #f3f4f6; text-align: left; padding: 6px 8px; font-size: 11px; text-transform: uppercase; letter-spacing: .05em; border-bottom: 2px solid #d1d5db; }
    td { padding: 5px 8px; border-bottom: 1px solid #e5e7eb; vertical-align: top; }
    tr:nth-child(even) td { background: #f9fafb; }
    @media print { body { margin: 0; } }
`;

/** The values of one medal, in the order of HEADINGS. */
function medalValues(
    row: MedalRow,
    t: Translate,
    ranks: RankOption[],
    locale: string,
): string[] {
    return [
        t(row.medal_type),
        row.member.full_name,
        row.member.pno ?? '',
        resolveRankLabel(row.member.rank, ranks, locale),
        row.member.unit_name ?? '',
        row.sport.name,
        row.event.name,
        row.tournament.name,
        row.session_name ?? '',
        formatDate(row.tournament.date_from),
        String(row.position ?? ''),
        row.remarks ?? '',
    ];
}

export function exportRelatedMedals(
    rows: MedalRow[],
    title: string,
    t: Translate,
    ranks: RankOption[],
    locale: string,
): void {
    downloadCsv(
        title,
        HEADINGS,
        rows.map((row) => medalValues(row, t, ranks, locale)),
    );
}

function printedRow(
    row: MedalRow,
    t: Translate,
    ranks: RankOption[],
    locale: string,
): string {
    const [medal, ...values] = medalValues(row, t, ranks, locale);
    const color = PRINT_MEDAL_COLORS[row.medal_type];
    const cells = values
        .map((value) => `<td>${escapeHtml(value)}</td>`)
        .join('');

    return `<tr><td style="color:${color};font-weight:600">${escapeHtml(medal)}</td>${cells}</tr>`;
}

export function printRelatedMedals(
    rows: MedalRow[],
    title: string,
    t: Translate,
    ranks: RankOption[],
    locale: string,
): void {
    const printedOn = t('Printed: :date').replace(
        ':date',
        formatDate(new Date()),
    );
    const headings = HEADINGS.map((heading) => `<th>${t(heading)}</th>`);
    const tableRows = rows.map((row) => printedRow(row, t, ranks, locale));

    printInNewWindow(`<!DOCTYPE html><html><head>
        <meta charset="utf-8"/>
        <title>${escapeHtml(title)}</title>
        <style>${PRINT_STYLES}</style>
    </head><body>
        <h2>${escapeHtml(title)}</h2>
        <p class="sub">${printedOn}</p>
        <table>
            <thead><tr>${headings.join('')}</tr></thead>
            <tbody>${tableRows.join('')}</tbody>
        </table>
    </body></html>`);
}
