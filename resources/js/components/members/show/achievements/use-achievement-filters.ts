import { useState } from 'react';
import { eventClassLabel } from '../helpers';
import type { AchievementFilters } from './types';

const NO_FILTERS: AchievementFilters = {
    dateFrom: '',
    dateTo: '',
    search: '',
    session: 'all',
    medal: 'all',
    tier: 'all',
    eventClass: 'all',
    benefit: 'all',
};

/** The dialog edits a draft, which changes the list only when applied. */
export function useAchievementFilters() {
    const [filters, setFilters] = useState(NO_FILTERS);
    const [draft, setDraft] = useState(NO_FILTERS);
    const [dialogOpen, setDialogOpen] = useState(false);

    return {
        filters,
        draft,
        dialogOpen,
        updateDraft: (changes: Partial<AchievementFilters>): void =>
            setDraft((current) => ({ ...current, ...changes })),
        openDialog: (): void => {
            setDraft(filters);
            setDialogOpen(true);
        },
        closeDialog: (): void => {
            setDraft(filters);
            setDialogOpen(false);
        },
        applyDraft: (): void => {
            setFilters(draft);
            setDialogOpen(false);
        },
        clearDraft: (): void => setDraft(NO_FILTERS),
        clearFilters: (): void => setFilters(NO_FILTERS),
    };
}

/** Labels of the active filters. The session is shown on its own. */
export function activeFilterChips(
    filters: AchievementFilters,
    t: (key: string) => string,
): string[] {
    const chips: string[] = [];

    if (filters.dateFrom) {
        chips.push(`${t('Date from')}: ${filters.dateFrom}`);
    }

    if (filters.dateTo) {
        chips.push(`${t('Date to')}: ${filters.dateTo}`);
    }

    if (filters.medal !== 'all') {
        chips.push(`${t('Medal')}: ${t(filters.medal)}`);
    }

    if (filters.tier !== 'all') {
        chips.push(`${t('Tier')}: ${filters.tier}`);
    }

    if (filters.eventClass !== 'all') {
        chips.push(`${t('Gender')}: ${eventClassLabel(filters.eventClass, t)}`);
    }

    if (filters.benefit !== 'all') {
        chips.push(`${t('Benefits')}: ${t(filters.benefit)}`);
    }

    if (filters.search) {
        chips.push(`${t('Search')}: ${filters.search}`);
    }

    return chips;
}
