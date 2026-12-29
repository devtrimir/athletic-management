import {
    Activity,
    ArrowLeftRight,
    Award,
    CalendarCheck,
    CalendarClock,
    CalendarRange,
    CircleDot,
    ClipboardList,
    FileWarning,
    IndianRupee,
    ListChecks,
    Medal,
    Shuffle,
    Star,
    TrendingUp,
    Trophy,
    UserCog,
    Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type ReportEntry = {
    /** The key of the report in its address, as in `ReportController::REPORTS`. */
    key: string;
    name: string;
    description: string;
    icon: LucideIcon;
};

export type ReportGroup = {
    title: string;
    reports: ReportEntry[];
};

/** All reports, for the reports page and its side menu. The texts still need `t()`. */
export const REPORT_GROUPS: ReportGroup[] = [
    {
        title: 'Athletes',
        reports: [
            {
                key: 'strength',
                name: 'Strength Report',
                description:
                    'Number of athletes by posting, sport, team, rank, home district or age group.',
                icon: Users,
            },
            {
                key: 'joining-exit-log',
                name: 'Joining and Exit Log',
                description:
                    'Who joined and who left the service, with the date and the reason.',
                icon: ArrowLeftRight,
            },
            {
                key: 'service-status',
                name: 'Status Report',
                description:
                    'Athletes, coaches and team prabharis by status, such as retired or dope positive.',
                icon: CircleDot,
            },
            {
                key: 'age-service',
                name: 'Age and Service',
                description:
                    'Age, years of service and expected retirement of each athlete.',
                icon: CalendarClock,
            },
            {
                key: 'missing-details',
                name: 'Missing Details',
                description:
                    'Athletes, coaches and teams whose records are incomplete.',
                icon: FileWarning,
            },
        ],
    },
    {
        title: 'Teams',
        reports: [
            {
                key: 'team-roster',
                name: 'Team Roster',
                description:
                    'The players of each team, with their rank, role and posting.',
                icon: ClipboardList,
            },
            {
                key: 'team-staffing',
                name: 'Team Staffing',
                description:
                    'The coaches, the in-charge and the number of players of each team.',
                icon: UserCog,
            },
            {
                key: 'team-movements',
                name: 'Team Movements',
                description:
                    'Who joined, left or changed a team, with the date and the reason.',
                icon: Shuffle,
            },
        ],
    },
    {
        title: 'Medals and performance',
        reports: [
            {
                key: 'medals',
                name: 'Medal Tally',
                description:
                    'Number of medals won, and the details of each medal.',
                icon: Medal,
            },
            {
                key: 'medals-by-member',
                name: 'Medals by Member',
                description:
                    'Gold, silver, bronze and merit medals of each athlete.',
                icon: Award,
            },
            {
                key: 'player-performance-ranking',
                name: 'Player Performance Ranking',
                description: 'Athletes ranked by the points they earned.',
                icon: TrendingUp,
            },
            {
                key: 'achievement-history',
                name: 'Achievement History',
                description:
                    'Every achievement, by date or as the full record of each athlete.',
                icon: Star,
            },
            {
                key: 'merit-records',
                name: 'Merit Records',
                description:
                    'Records set with a medal: the old and the new record, and who held the old one.',
                icon: Trophy,
            },
            {
                key: 'participation',
                name: 'Participation Report',
                description:
                    'Who played in which tournament and event, also without a medal.',
                icon: ListChecks,
            },
            {
                key: 'promotions-rewards',
                name: 'Promotions and Rewards',
                description:
                    'Promotions and cash rewards of athletes and coaches, with the medals they were given for.',
                icon: IndianRupee,
            },
        ],
    },
    {
        title: 'External coaching and calendar',
        reports: [
            {
                key: 'external-attendance',
                name: 'External Attendance Summary',
                description:
                    'Present, late, absent and excused days by athlete, coach or venue.',
                icon: CalendarCheck,
            },
            {
                key: 'external-performance',
                name: 'External Performance Trend',
                description:
                    'First, latest and average score of each athlete, and the change between them.',
                icon: Activity,
            },
            {
                key: 'sports-calendar',
                name: 'Sports Calendar Status',
                description:
                    'Planned competitions of each year, and whether their report has arrived.',
                icon: CalendarRange,
            },
        ],
    },
];
