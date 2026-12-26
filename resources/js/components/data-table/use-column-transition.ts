import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import type { ColumnVisibility } from './use-column-visibility';

export type ColumnPhase = 'entering' | 'leaving' | undefined;

/** How long the animations in `app.css` take, in ms. Entering includes the delay of the last row. */
const ENTER_TIME = 1000;
const LEAVE_TIME = 220;

/** Rows after this one start the wave again, so rows far down the page do not wait for it. */
const ROWS_IN_WAVE = 20;
const ROW_DELAY = 12;

/**
 * Lets columns slide open and shut. A hidden column stays in the table until it
 * has closed, so render `rendered` instead of the visibility itself.
 */
export function useColumnTransition(visibility: ColumnVisibility) {
    /** The columns as they were before the running animation. */
    const [settled, setSettled] = useState(visibility);
    const ids = Object.keys(visibility);
    const entering = ids.filter((id) => visibility[id] && !settled[id]);
    const leaving = ids.filter((id) => !visibility[id] && settled[id]);
    const isEntering = entering.length > 0;
    const isAnimating = isEntering || leaving.length > 0;

    useEffect(() => {
        if (!isAnimating) {
            return;
        }

        const timer = setTimeout(
            () => setSettled(visibility),
            isEntering ? ENTER_TIME : LEAVE_TIME,
        );

        return () => clearTimeout(timer);
    }, [visibility, isAnimating, isEntering]);

    function phaseOf(columnId: string): ColumnPhase {
        if (entering.includes(columnId)) {
            return 'entering';
        }

        return leaving.includes(columnId) ? 'leaving' : undefined;
    }

    const rendered: ColumnVisibility = { ...visibility };

    for (const id of leaving) {
        rendered[id] = true;
    }

    return { rendered, phaseOf };
}

/** For the heading and every cell, because the widest one decides the width of the column. */
export function columnAnimation(phase: ColumnPhase): string | undefined {
    if (!phase) {
        return undefined;
    }

    return cn(
        // Wrapped badges would make the rows jump while the column is narrow.
        'motion-safe:[&_[data-slot=badge]]:whitespace-nowrap',
        phase === 'entering'
            ? 'motion-safe:animate-column-in'
            : 'motion-safe:animate-column-out',
    );
}

/**
 * Ref for the cells of a new column: the column opens at once, and its cells
 * appear from top to bottom. The delay goes away with the ref, because it would
 * also slow down the closing of the column.
 */
export function delayCellAnimation(cell: HTMLTableCellElement | null) {
    const row = cell?.parentElement;

    if (!cell || !(row instanceof HTMLTableRowElement)) {
        return;
    }

    const delay = (row.sectionRowIndex % ROWS_IN_WAVE) * ROW_DELAY;
    cell.style.animationDelay = `0ms, ${delay}ms`;

    return () => {
        cell.style.animationDelay = '';
    };
}

/** Ref for the heading of a new column, which may open outside the visible part of the table. */
export function scrollToNewColumn(heading: HTMLElement | null) {
    heading?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center',
    });
}
