import { useEffect, useRef, useState } from 'react';
import { enableDragToPan } from './drag-to-pan';

/** Whether the table is wider than its frame, and which end is in view. */
export type TableEdge = {
    overflow: boolean;
    atStart: boolean;
    atEnd: boolean;
};

export type ScrollTarget = 'start' | 'left' | 'right' | 'end';

/** The scrolling element is the container that `Table` puts around itself. */
function findScroller(frame: HTMLElement | null): HTMLElement | null {
    return (
        frame?.querySelector<HTMLElement>('[data-slot=table-container]') ?? null
    );
}

/** Sideways scrolling of a wide table. Put `frameRef` on the element around the `Table`. */
export function useTableScroll() {
    const frameRef = useRef<HTMLDivElement>(null);
    const [edge, setEdge] = useState<TableEdge>({
        overflow: false,
        atStart: true,
        atEnd: true,
    });

    useEffect(() => {
        const el = findScroller(frameRef.current);

        if (!el) {
            return;
        }

        const update = () =>
            setEdge({
                overflow: el.scrollWidth > el.clientWidth + 1,
                atStart: el.scrollLeft <= 1,
                atEnd: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1,
            });
        const observer = new ResizeObserver(update);

        update();
        el.addEventListener('scroll', update, { passive: true });
        observer.observe(el);

        if (el.firstElementChild) {
            observer.observe(el.firstElementChild);
        }

        const disableDragToPan = enableDragToPan(el);

        return () => {
            observer.disconnect();
            el.removeEventListener('scroll', update);
            disableDragToPan();
        };
    }, []);

    function scrollTo(target: ScrollTarget) {
        const el = findScroller(frameRef.current);

        if (!el) {
            return;
        }

        const step = el.clientWidth * 0.6;
        const left = {
            start: 0,
            left: el.scrollLeft - step,
            right: el.scrollLeft + step,
            end: el.scrollWidth,
        }[target];

        el.scrollTo({ left, behavior: 'smooth' });
    }

    return { frameRef, edge, scrollTo };
}
