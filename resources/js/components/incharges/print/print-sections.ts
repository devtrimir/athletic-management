import type { SectionKey } from './types';

/** Parts of the record that can be left out of the print, in the order they are printed. */
export const PRINT_SECTIONS: { key: SectionKey; label: string }[] = [
    { key: 'overview', label: 'Overview' },
    { key: 'teams', label: 'Team assignments' },
    { key: 'achievements', label: 'Achievements' },
    { key: 'specialAchievements', label: 'Special achievements' },
    { key: 'promotions', label: 'Promotions / rewards' },
    { key: 'status', label: 'Status history' },
];

export const ALL_SECTIONS = PRINT_SECTIONS.map(({ key }) => key);
