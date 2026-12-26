import { escapeHtml } from '@/lib/escape-html';
import { openHtmlWindow } from '@/lib/print-window';
import type { SportsCalendar } from '../types';

type PrintColumn = { key: keyof SportsCalendar; label: string };

export const PRINT_COLUMNS: PrintColumn[] = [
    { key: 'year', label: 'Year' },
    { key: 'competition_name', label: 'Competition' },
    { key: 'proposed_month', label: 'Inter-unit / District competition month' },
    {
        key: 'proposed_month_annual',
        label: 'UP Police annual competition month',
    },
    { key: 'proposed_venue', label: 'Proposed venue' },
];

const PRINT_STYLES = `
    body{font-family:sans-serif;font-size:10px;line-height:1.3;padding:12px}
    h2{font-size:13px;margin:0 0 8px}
    table{width:100%;border-collapse:collapse}
    th,td{border:1px solid #ccc;padding:3px 6px;text-align:left;vertical-align:top}
    th{background:#f0f0f0;font-weight:600}
`;

/** Opens the entries in a new window, which prints and then closes itself. */
export function printCalendars(
    calendars: SportsCalendar[],
    columns: PrintColumn[],
    t: (key: string) => string,
): void {
    const title = escapeHtml(t('Sports calendars'));
    const headings = columns.map(
        ({ label }) => `<th>${escapeHtml(t(label))}</th>`,
    );
    const rows = calendars.map((calendar) => calendarRow(calendar, columns));

    openHtmlWindow(`<!DOCTYPE html><html><head><meta charset="utf-8">
        <title>${title}</title>
        <style>${PRINT_STYLES}</style></head><body>
        <h2>${title}</h2>
        <table>
            <thead><tr>${headings.join('')}</tr></thead>
            <tbody>${rows.join('')}</tbody>
        </table>
        <script>window.onload=function(){window.print();window.close();}</script>
    </body></html>`);
}

function calendarRow(calendar: SportsCalendar, columns: PrintColumn[]): string {
    const cells = columns.map(
        ({ key }) => `<td>${escapeHtml(String(calendar[key] ?? ''))}</td>`,
    );

    return `<tr>${cells.join('')}</tr>`;
}
