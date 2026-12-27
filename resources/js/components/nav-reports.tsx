import { Link, usePage } from '@inertiajs/react';
import {
    Activity,
    ArrowLeftRight,
    Award,
    BarChart2,
    CalendarCheck,
    CalendarClock,
    CalendarRange,
    ClipboardList,
    FileWarning,
    IndianRupee,
    ListChecks,
    Medal,
    Shuffle,
    Star,
    TrendingUp,
    UserCog,
    Users,
} from 'lucide-react';
import * as ReportController from '@/actions/App/Http/Controllers/ReportController';
import ReportsMedalsController from '@/actions/App/Http/Controllers/ReportsMedalsController';
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { useTranslation } from '@/hooks/use-translation';
import type { Auth } from '@/types';

// Paths: medals uses the dedicated controller; all others use ReportController.show.
const REPORT_PATHS = {
    medals: ReportsMedalsController.definition.url,
    medalsByMember: ReportController.show('medals-by-member').url,
    playerPerformanceRanking: ReportController.show(
        'player-performance-ranking',
    ).url,
    achievementHistory: ReportController.show('achievement-history').url,
    participation: ReportController.show('participation').url,
    promotionsRewards: ReportController.show('promotions-rewards').url,
    teamRoster: ReportController.show('team-roster').url,
    teamStaffing: ReportController.show('team-staffing').url,
    teamMovements: ReportController.show('team-movements').url,
    joiningExitLog: ReportController.show('joining-exit-log').url,
    ageService: ReportController.show('age-service').url,
    strength: ReportController.show('strength').url,
    missingDetails: ReportController.show('missing-details').url,
    externalAttendance: ReportController.show('external-attendance').url,
    externalPerformance: ReportController.show('external-performance').url,
    sportsCalendar: ReportController.show('sports-calendar').url,
} as const;

export function NavReports() {
    const { t } = useTranslation();
    const { isCurrentUrl } = useCurrentUrl();
    const { auth } = usePage().props as { auth?: Partial<Auth> };

    if (!auth?.permissions?.includes('reports.view')) {
        return null;
    }

    const items = [
        {
            key: 'medals',
            title: t('Medal Tally'),
            href: REPORT_PATHS.medals,
            icon: Medal,
        },
        {
            key: 'medals-by-member',
            title: t('Medals by Member'),
            href: REPORT_PATHS.medalsByMember,
            icon: Award,
        },
        {
            key: 'player-performance-ranking',
            title: t('Player Performance Ranking'),
            href: REPORT_PATHS.playerPerformanceRanking,
            icon: TrendingUp,
        },
        {
            key: 'achievement-history',
            title: t('Achievement History'),
            href: REPORT_PATHS.achievementHistory,
            icon: Star,
        },
        {
            key: 'participation',
            title: t('Participation Report'),
            href: REPORT_PATHS.participation,
            icon: ListChecks,
        },
        {
            key: 'promotions-rewards',
            title: t('Promotions and Rewards'),
            href: REPORT_PATHS.promotionsRewards,
            icon: IndianRupee,
        },
        {
            key: 'team-roster',
            title: t('Team Roster'),
            href: REPORT_PATHS.teamRoster,
            icon: ClipboardList,
        },
        {
            key: 'team-staffing',
            title: t('Team Staffing'),
            href: REPORT_PATHS.teamStaffing,
            icon: UserCog,
        },
        {
            key: 'team-movements',
            title: t('Team Movements'),
            href: REPORT_PATHS.teamMovements,
            icon: Shuffle,
        },
        {
            key: 'joining-exit-log',
            title: t('Joining and Exit Log'),
            href: REPORT_PATHS.joiningExitLog,
            icon: ArrowLeftRight,
        },
        {
            key: 'age-service',
            title: t('Age and Service'),
            href: REPORT_PATHS.ageService,
            icon: CalendarClock,
        },
        {
            key: 'strength',
            title: t('Strength Report'),
            href: REPORT_PATHS.strength,
            icon: Users,
        },
        {
            key: 'missing-details',
            title: t('Missing Details'),
            href: REPORT_PATHS.missingDetails,
            icon: FileWarning,
        },
        {
            key: 'external-attendance',
            title: t('External Attendance Summary'),
            href: REPORT_PATHS.externalAttendance,
            icon: CalendarCheck,
        },
        {
            key: 'external-performance',
            title: t('External Performance Trend'),
            href: REPORT_PATHS.externalPerformance,
            icon: Activity,
        },
        {
            key: 'sports-calendar',
            title: t('Sports Calendar Status'),
            href: REPORT_PATHS.sportsCalendar,
            icon: CalendarRange,
        },
    ];

    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarGroupLabel className="flex w-full items-center gap-2">
                <BarChart2 className="size-4 shrink-0" />
                <span>{t('Reports')}</span>
            </SidebarGroupLabel>
            <SidebarMenu>
                {items.map((item) => (
                    <SidebarMenuItem key={item.key}>
                        <SidebarMenuButton
                            asChild
                            isActive={isCurrentUrl(item.href)}
                            tooltip={item.title}
                        >
                            <Link href={item.href} prefetch>
                                <item.icon />
                                <span>{item.title}</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                ))}
            </SidebarMenu>
        </SidebarGroup>
    );
}
