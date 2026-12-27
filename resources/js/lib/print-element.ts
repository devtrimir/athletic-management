/** Prints one element of the page and puts it back afterwards. */
export function printElement(target: HTMLElement): void {
    // Reparent the sheet to <body> for the duration of the print so the
    // print-isolation CSS only has to hide top-level siblings. Restored
    // on afterprint (fires even when the dialog is cancelled).
    const parent = target.parentNode;
    const nextSibling = target.nextSibling;
    document.body.appendChild(target);

    window.addEventListener(
        'afterprint',
        () => parent?.insertBefore(target, nextSibling),
        { once: true },
    );
    window.print();
}
