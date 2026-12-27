export type SectionKey =
    | 'identity'
    | 'contact'
    | 'service'
    | 'sports'
    | 'status'
    | 'teams'
    | 'externalCoaching'
    | 'achievements'
    | 'specialAchievements'
    | 'promotions'
    | 'timeline';

/** Parts of the record that can be left out of the print, in the order they are offered. */
export const PRINT_SECTIONS: { key: SectionKey; label: string }[] = [
    { key: 'identity', label: 'Identity and personal details' },
    { key: 'contact', label: 'Contact and address' },
    { key: 'service', label: 'Service and posting' },
    { key: 'sports', label: 'Sports and eligibility' },
    { key: 'teams', label: 'Team memberships' },
    { key: 'externalCoaching', label: 'External coaching' },
    { key: 'achievements', label: 'Achievements' },
    { key: 'specialAchievements', label: 'Special achievements' },
    { key: 'promotions', label: 'Promotions / rewards' },
    { key: 'status', label: 'Status history' },
    { key: 'timeline', label: 'Record timeline' },
];

export const DEFAULT_SECTIONS: SectionKey[] = [
    'identity',
    'contact',
    'service',
    'sports',
    'teams',
    'achievements',
    'specialAchievements',
    'promotions',
    'status',
];
