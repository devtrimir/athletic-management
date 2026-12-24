/** Writes the document into a new window and opens its print dialog. */
export function printInNewWindow(html: string): void {
    const win = window.open('', '_blank', 'width=900,height=700');

    if (!win) {
        return;
    }

    win.document.write(html);
    win.document.close();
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
