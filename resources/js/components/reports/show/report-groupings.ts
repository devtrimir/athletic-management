import {
    ACHIEVEMENT_HISTORY,
    EXTERNAL_ATTENDANCE,
    JOINING_EXIT_LOG,
    MISSING_DETAILS,
    PARTICIPATION,
    PROMOTIONS_REWARDS,
    SERVICE_STATUS,
    SPORTS_CALENDAR,
    STRENGTH,
} from './types';

/** What the rows of a report can be, with the text of the tab. Other reports have no tabs. */
export const REPORT_GROUPINGS: Record<
    string,
    Record<string, string> | undefined
> = {
    [STRENGTH]: {
        level: 'Level',
        posting: 'Posting',
        sport: 'Sport',
        team: 'Team',
        rank: 'Rank',
        home_district: 'Home district',
        age_group: 'Age group',
    },
    [MISSING_DETAILS]: {
        athletes: 'Athletes',
        coaches: 'Coaches',
        teams: 'Teams',
    },
    [ACHIEVEMENT_HISTORY]: {
        date: 'By date',
        athlete: 'By athlete',
    },
    [PARTICIPATION]: {
        date: 'All participations',
        athlete: 'By athlete',
        sport: 'By sport',
        tournament: 'By tournament',
    },
    [PROMOTIONS_REWARDS]: {
        medal: 'By medal',
        date: 'By date',
        rank: 'By rank',
    },
    [EXTERNAL_ATTENDANCE]: {
        athlete: 'By athlete',
        coach: 'By coach',
        venue: 'By venue',
    },
    [SPORTS_CALENDAR]: {
        competition: 'All competitions',
        year: 'By year',
    },
    [SERVICE_STATUS]: {
        athletes: 'Athletes',
        coaches: 'Coaches',
        incharges: 'Team prabharis',
    },
    [JOINING_EXIT_LOG]: {
        joined: 'Joined',
        left: 'Left',
    },
};
