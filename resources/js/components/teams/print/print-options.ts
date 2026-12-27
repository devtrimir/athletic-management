export type PageOrientation = 'portrait' | 'landscape';

export type PrintOptions = {
    isSummaryReport: boolean;
    orientation: PageOrientation;
    showAll: boolean;
    showGd: boolean;
    showSportQuota: boolean;
    showCoaches: boolean;
    showRemoved: boolean;
};

function sectionName(value: string): string {
    const name = value.toLowerCase().trim().replace(/\s+/g, '_');

    return name === 'sports_quota' || name === 'sports-quota'
        ? 'sport_quota'
        : name;
}

/** What to print, read from the page address. Naming no section means all. */
export function readPrintOptions(search: string): PrintOptions {
    const params = new URLSearchParams(search);
    const sections = new Set(
        (params.get('print_sections') ?? 'all')
            .split(',')
            .map(sectionName)
            .filter(Boolean),
    );
    const showAll = sections.size === 0 || sections.has('all');

    return {
        isSummaryReport:
            params.get('report')?.trim().toLowerCase() === 'sankhyatmak',
        orientation:
            params.get('page_mode')?.trim().toLowerCase() === 'portrait'
                ? 'portrait'
                : 'landscape',
        showAll,
        showGd: sections.has('gd'),
        showSportQuota: sections.has('sport_quota'),
        showCoaches: showAll || sections.has('coaches'),
        showRemoved: sections.has('removed'),
    };
}
