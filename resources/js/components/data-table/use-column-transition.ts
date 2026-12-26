import { useEffect, useState } from 'react';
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

export function columnWidthAnimation(phase: ColumnPhase): string | undefined {
    if (phase === 'entering') {
        return 'motion-safe:animate-column-open';
    }

    return phase === 'leaving' ? 'motion-safe:animate-column-close' : undefined;
}

export function columnCellAnimation(phase: ColumnPhase): string | undefined {
    if (phase === 'entering') {
        return 'motion-safe:animate-column-cell-in';
    }

    return phase === 'leaving'
        ? 'motion-safe:animate-column-cell-out'
        : undefined;
}

/** The cells of a new column appear from top to bottom. */
export function rowAnimationDelay(
    phase: ColumnPhase,
    rowIndex: number,
): string | undefined {
    return phase === 'entering'
        ? `${(rowIndex % ROWS_IN_WAVE) * ROW_DELAY}ms`
        : undefined;
}

/** Ref for the heading of a new column, which may open outside the visible part of the table. */
export function scrollToNewColumn(heading: HTMLElement | null) {
    heading?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center',
    });
}
