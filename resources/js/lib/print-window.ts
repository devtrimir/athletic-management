/** Writes the document into a new window; null when the browser blocks it. */
export function openHtmlWindow(html: string): Window | null {
    const win = window.open('', '_blank', 'width=900,height=700');

    win?.document.write(html);
    win?.document.close();

    return win;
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
        ? `<div class="row"><span class="label">${label}</span><span class="val">${value}</span></div>`
        : '';
}

/** A table with its heading; prints nothing when there are no rows. */
export function printTable(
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
