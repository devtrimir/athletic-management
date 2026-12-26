import { escapeHtml } from './escape-html';

/** Writes the document into a new window; null when the browser blocks it. */
export function openHtmlWindow(html: string): Window | null {
    const win = window.open('', '_blank', 'width=900,height=700');

    if (win) {
        writeHtml(win, html);
    }

    return win;
}

/** For a window that was opened before its content was loaded. */
export function writeHtml(win: Window, html: string): void {
    win.document.write(html);
    win.document.close();
}

/** Writes the document into a new window and opens its print dialog. */
export function printInNewWindow(html: string): void {
    const win = openHtmlWindow(html);

    if (!win) {
        return;
    }

    // Give the new window time to lay out the page before printing it.
    setTimeout(() => {
        win.focus();
        win.print();
    }, 300);
}

/** Label and value line of a printed quick view; empty values print nothing. */
export function printRow(
    label: string,
    value: string | null | undefined,
): string {
    return value
        ? `<div class="row"><span class="label">${escapeHtml(label)}</span><span class="val">${escapeHtml(value)}</span></div>`
        : '';
}

/** A table row of plain texts; an empty value gives an empty cell. */
export function printTableRow(cells: (string | null | undefined)[]): string {
    const printedCells = cells.map((cell) => `<td>${escapeHtml(cell)}</td>`);

    return `<tr>${printedCells.join('')}</tr>`;
}

/**
 * A table with its heading; prints nothing when there are no rows. The rows
 * are HTML and inserted as they are, so build them with `printTableRow`.
 */
export function printTable(
    title: string,
    headings: string[],
    rows: string[],
): string {
    if (rows.length === 0) {
        return '';
    }

    const headingCells = headings
        .map((heading) => `<th>${escapeHtml(heading)}</th>`)
        .join('');

    return `<h2>${escapeHtml(title)}</h2>
    <table><thead><tr>${headingCells}</tr></thead>
    <tbody>${rows.join('')}</tbody></table>`;
}
