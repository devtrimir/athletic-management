import type { Team } from './types';

export type RosterSections = {
    all: boolean;
    gd: boolean;
    sportQuota: boolean;
    coaches: boolean;
    removed: boolean;
};

export type TeamReport = 'roster' | 'sankhyatmak';

export function defaultSections(removed: boolean): RosterSections {
    return { all: true, gd: false, sportQuota: false, coaches: true, removed };
}

export function hasRemovedPlayers(teams: Team[]): boolean {
    return teams.some((team) => team.removed_players_count > 0);
}

/** Section names as the print and export pages read them. */
export function sectionNames(
    sections: RosterSections,
    allowRemoved: boolean,
): string[] {
    const names: string[] = [];

    if (sections.all) {
        names.push('all');
    }

    if (sections.gd) {
        names.push('gd');
    }

    if (sections.sportQuota) {
        names.push('sport_quota');
    }

    if (sections.coaches) {
        names.push('coaches');
    }

    if (sections.removed && allowRemoved) {
        names.push('removed');
    }

    return names;
}

/** Query value for the chosen sections; choosing none means all. */
export function sectionsParam(
    sections: RosterSections,
    allowRemoved: boolean,
): string {
    return sectionNames(sections, allowRemoved).join(',') || 'all';
}
