import type { ExternalCoachProfile } from '@/components/external-coaches/show/types';
import { escapeHtml } from '@/lib/escape-html';
import { writeHtml } from '@/lib/print-window';
import { COLUMN_LABELS } from './describe-assignment';
import type { AssignmentDescription, DetailRow } from './describe-assignment';

type Translate = (key: string) => string;

const PRINT_STYLES = `
    @page{margin:4mm}
    body{font-family:Arial,sans-serif;padding:4px;font-size:9px}
    h2{font-size:14px;margin:0 0 4px}
    table{width:100%;border-collapse:collapse}
    .mini{width:100%;border-collapse:collapse;margin:0}
    .mini td{border:1px solid #d1d5db;padding:2px 4px}
    .mini-label{background:#f3f4f6;color:#4b5563;width:38%;font-size:8px}
    .mini-value{width:62%}
    th,td{border:1px solid #ccc;padding:3px 4px;text-align:left}
    th{background:#f3f4f6}
    .muted{color:#666;font-size:8px;margin-bottom:4px}
`;

/** Writes the list into the opened window, which prints and then closes itself. */
export function writeAssignmentsPrint(
    printWindow: Window,
    coach: ExternalCoachProfile,
    assignments: AssignmentDescription[],
    t: Translate,
): void {
    writeHtml(printWindow, printDocument(coach, assignments, t));
}

function printDocument(
    coach: ExternalCoachProfile,
    assignments: AssignmentDescription[],
    t: Translate,
): string {
    const name = escapeHtml(coach.name);
    const headings = COLUMN_LABELS.map((label) => `<th>${t(label)}</th>`);

    return `<!doctype html><html><head><meta charset="utf-8">
        <title>${t('External coach assignments')}</title>
        <style>${PRINT_STYLES}</style></head><body>
        <h2>${t('Assignments of :name').replace(':name', () => name)}</h2>
        <div class="muted">${t('External coach')}: ${name} (${escapeHtml(coach.email)})</div>
        <table>
            <thead><tr>${headings.join('')}</tr></thead>
            <tbody>${assignments.map(assignmentRow).join('')}</tbody>
        </table>
        <script>window.onload=()=>{window.print();window.close()};</script>
    </body></html>`;
}

function assignmentRow(
    assignment: AssignmentDescription,
    index: number,
): string {
    return `<tr>
        <td>${index + 1}</td>
        <td>${detailTable(assignment.player)}</td>
        <td>${detailTable(assignment.training)}</td>
        <td>${detailTable(assignment.status)}</td>
        <td>${detailTable(assignment.timeline)}</td>
    </tr>`;
}

function detailTable(details: DetailRow[]): string {
    const rows = details.map(
        (row) =>
            `<tr><td class="mini-label">${escapeHtml(row.label)}</td><td class="mini-value">${printedValue(row)}</td></tr>`,
    );

    return `<table class="mini"><tbody>${rows.join('')}</tbody></table>`;
}

function printedValue({ key, value }: DetailRow): string {
    const text = escapeHtml(value).replaceAll('\n', '<br/>');

    return key === 'name' ? `<strong>${text}</strong>` : text;
}
