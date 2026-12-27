import { Link, usePage } from '@inertiajs/react';
import {
    BarChart2,
    LayoutGrid,
    CalendarDays,
    ScrollText,
    Settings2,
    Shield,
    ShieldCheck,
    Trophy,
    UserCheck,
    UserRoundCheck,
    Users,
} from 'lucide-react';
import CoachController from '@/actions/App/Http/Controllers/CoachController';
import InchargeController from '@/actions/App/Http/Controllers/InchargeController';
import MemberController from '@/actions/App/Http/Controllers/MemberController';
import * as ReportController from '@/actions/App/Http/Controllers/ReportController';
import { index as sportsCalendarIndex } from '@/actions/App/Http/Controllers/SportsCalendarController';
import TeamController from '@/actions/App/Http/Controllers/TeamController';
import TournamentController from '@/actions/App/Http/Controllers/TournamentController';
import AppLogo from '@/components/app-logo';
import { LocaleSwitcher } from '@/components/locale-switcher';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { SidebarButton } from '@/components/sidebar-button';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
    useSidebar,
} from '@/components/ui/sidebar';
import { useExternalCoachingMenu } from '@/hooks/use-external-coaching-menu';
import { usePageSection } from '@/hooks/use-page-section';
import { useTranslation } from '@/hooks/use-translation';
import { dashboard } from '@/routes';
import { edit as editProfile } from '@/routes/profile';
import type { Auth, NavItem } from '@/types';

type SidebarItem = NavItem & { permission?: string };

export function AppSidebar({
    isHidden,
    buttonAction,
}: {
    isHidden: boolean;
    buttonAction: string;
}) {
    const { t } = useTranslation();
    const { isMobile, state } = useSidebar();
    const { auth } = usePage().props as { auth?: Partial<Auth> };
    const permissions = new Set(auth?.permissions ?? []);
    const section = usePageSection();
    const [firstExternalCoachingPage] = useExternalCoachingMenu();

    function allowed(items: SidebarItem[]): SidebarItem[] {
        return items.filter(
            ({ permission }) =>
                permission === undefined || permissions.has(permission),
        );
    }

    // A section has one entry here: its pages are in the side menu that opens beside them.
    const externalCoachingItems: SidebarItem[] = firstExternalCoachingPage
        ? [
              {
                  title: t('External coaching'),
                  href: firstExternalCoachingPage.href,
                  icon: ShieldCheck,
                  isActive: section === 'external-coaching',
              },
          ]
        : [];

    const mainNavItems = allowed([
        { title: t('Dashboard'), href: dashboard(), icon: LayoutGrid },
        {
            title: t('Team Prabhari'),
            href: InchargeController.index.url(),
            icon: UserRoundCheck,
            permission: 'incharges.view',
        },
        {
            title: t('Teams'),
            href: TeamController.index.url(),
            icon: Shield,
            permission: 'teams.view',
        },
        {
            title: t('Tournaments'),
            href: TournamentController.index.url(),
            icon: Trophy,
            permission: 'tournaments.view',
        },

        {
            title: t('Athletes'),
            href: MemberController.index.url(),
            icon: Users,
            permission: 'members.view',
        },
        {
            title: t('Coaches'),
            href: CoachController.index.url(),
            icon: UserCheck,
            permission: 'coaches.view',
        },
        {
            title: t('Sports calendars'),
            href: sportsCalendarIndex.url(),
            icon: CalendarDays,
            permission: 'sports-calendars.view',
        },
        ...externalCoachingItems,
        {
            title: t('Reports'),
            href: ReportController.index.url(),
            icon: BarChart2,
            permission: 'reports.view',
            isActive: section === 'reports',
        },
    ]);

    const adminNavItems = allowed([
        {
            title: t('Audit logs'),
            href: '/audit-logs',
            icon: ScrollText,
            permission: 'audit-logs.view',
        },
        {
            title: t('Settings'),
            href: editProfile(),
            icon: Settings2,
            isActive: section === 'settings',
        },
    ]);

    return (
        <Sidebar collapsible={isHidden ? 'offcanvas' : 'icon'} variant="inset">
            <SidebarHeader className="flex-row items-center gap-2 group-data-[collapsible=icon]:flex-col">
                <SidebarMenu className="flex-1">
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
                <SidebarButton action={buttonAction} className="shrink-0" />
            </SidebarHeader>
            <SidebarRail />

            <SidebarContent className="[scrollbar-width:none] group-data-[collapsible=icon]:overflow-x-hidden group-data-[collapsible=icon]:overflow-y-auto [&>[data-slot=sidebar-group]+[data-slot=sidebar-group]]:border-t [&>[data-slot=sidebar-group]+[data-slot=sidebar-group]]:border-sidebar-foreground/20 [&>[data-slot=sidebar-group]+[data-slot=sidebar-group]]:pt-2">
                <NavMain items={mainNavItems} groupLabel={t('Main')} />
                <NavMain items={adminNavItems} groupLabel={t('Admin')} />
            </SidebarContent>

            <SidebarFooter>
                <div
                    className="flex items-center justify-between gap-2 pb-2 pl-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:pl-0"
                    data-test="sidebar-locale-switcher"
                >
                    {isMobile || state === 'expanded' ? (
                        <>
                            <span className="text-xs font-medium tracking-wide text-sidebar-foreground/60 uppercase">
                                {t('Language')}
                            </span>
                            <LocaleSwitcher className="border-sidebar-border bg-sidebar-accent/30" />
                        </>
                    ) : (
                        <LocaleSwitcher collapsed />
                    )}
                </div>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
