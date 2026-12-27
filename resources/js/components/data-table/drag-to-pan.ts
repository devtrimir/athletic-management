/** A press on one of these is never the start of a drag. */
const PAN_IGNORE =
    'a,button,input,select,textarea,label,[role=button],[role=checkbox],[role=combobox],[data-no-pan]';

/** A press that moves less than this many pixels stays a click. */
const PAN_THRESHOLD = 6;

/** The click that ends a drag must not open the row under the pointer. */
function swallowNextClick(el: HTMLElement) {
    const swallow = (event: Event) => event.stopPropagation();

    el.addEventListener('click', swallow, { capture: true, once: true });
    setTimeout(() => el.removeEventListener('click', swallow, true), 0);
}

/** Lets the mouse drag a scrolling element. Returns a function that turns it off. */
export function enableDragToPan(el: HTMLElement): () => void {
    let origin: { x: number; y: number; left: number; top: number } | null =
        null;
    let panning = false;

    const onDown = (event: PointerEvent) => {
        if (
            event.pointerType !== 'mouse' ||
            event.button !== 0 ||
            (event.target as HTMLElement).closest(PAN_IGNORE)
        ) {
            return;
        }

        origin = {
            x: event.clientX,
            y: event.clientY,
            left: el.scrollLeft,
            top: el.scrollTop,
        };
    };
    const onMove = (event: PointerEvent) => {
        if (!origin) {
            return;
        }

        const dx = event.clientX - origin.x;
        const dy = event.clientY - origin.y;

        if (!panning && Math.hypot(dx, dy) > PAN_THRESHOLD) {
            panning = true;
            el.style.cursor = 'grabbing';
            el.style.userSelect = 'none';
        }

        if (panning) {
            el.scrollLeft = origin.left - dx;
            el.scrollTop = origin.top - dy;
        }
    };
    const onUp = () => {
        if (panning) {
            swallowNextClick(el);
            el.style.cursor = '';
            el.style.userSelect = '';
        }

        origin = null;
        panning = false;
    };

    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    return () => {
        el.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
    };
}
