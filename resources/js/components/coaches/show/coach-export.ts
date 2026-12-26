import { escapeHtml } from '@/lib/escape-html';
import type { Coach } from './types';

export const EXPORT_COLUMNS = [
    { key: 'pno', label: 'PNO' },
    { key: 'full_name', label: 'Name' },
    { key: 'display_name', label: 'Display Name' },
    { key: 'mobile', label: 'Mobile' },
] as const;

export type ExportColumnKey = (typeof EXPORT_COLUMNS)[number]['key'];

/** Opens a one-row table of the chosen columns in a new window and prints it. */
export function printCoach(
    coach: Coach,
    columnKeys: ExportColumnKey[],
    t: (key: string) => string,
): void {
    const columns = EXPORT_COLUMNS.filter(({ key }) =>
        columnKeys.includes(key),
    );
    const headers = columns.map(({ label }) => `<th>${t(label)}</th>`).join('');
    const cells = columns
        .map(({ key }) => `<td>${escapeHtml(coach[key])}</td>`)
        .join('');
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${t('Coach Profile')}</title><style>body{font-family:sans-serif;font-size:12px;padding:16px}h2{font-size:16px;margin:0 0 12px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ccc;padding:4px 8px;text-align:left}th{background:#f0f0f0;font-weight:600}</style></head><body><h2>${t('Coach Profile')}</h2><table><thead><tr>${headers}</tr></thead><tbody><tr>${cells}</tr></tbody></table><script>window.onload=function(){window.print();window.close();}</script></body></html>`;
    const win = window.open('', '_blank', 'width=900,height=700');

    if (!win) {
        return;
    }

    win.document.write(html);
    win.document.close();
}
