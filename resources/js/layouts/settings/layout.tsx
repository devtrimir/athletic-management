import { usePage } from '@inertiajs/react';
import {
    BriefcaseIcon,
    Building2,
    CalendarDays,
    CircleDot,
    ChevronsUp,
    GraduationCap,
    Landmark,
    Layers,
    LocateIcon,
    Lock,
    Medal,
    Monitor,
    PanelTop,
    Shield,
    Star,
    Tags,
    Trophy,
    User,
    Users,
} from 'lucide-react';
import type { PropsWithChildren } from 'react';
import Heading from '@/components/heading';
import { SectionMenuHeader } from '@/components/section-menu-header';
import { SideMenuGroup } from '@/components/side-menu-group';
import { Separator } from '@/components/ui/separator';
import { SETTINGS_BACK_URL_KEY } from '@/hooks/use-page-section';
import { useSectionMenuRail } from '@/hooks/use-section-menu-rail';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import { edit as editAppearance } from '@/routes/appearance';
import { index as designationsIndex } from '@/routes/designations';
import { index as districtsIndex } from '@/routes/districts';
import { index as gameLevelsIndex } from '@/routes/game-levels';
import { index as nisMastersIndex } from '@/routes/nis-masters';
import { edit as editOrganisation } from '@/routes/organisation';
import { index as pointSchemesIndex } from '@/routes/point-schemes';
import { edit } from '@/routes/profile';
import { edit as editProfileTabs } from '@/routes/profile-tabs';
import { index as ranksIndex } from '@/routes/ranks';
import { index as rolesIndex } from '@/routes/roles';
import { edit as editSecurity } from '@/routes/security';
import { index as serviceStatusesIndex } from '@/routes/service-statuses';
import { index as sessionsIndex } from '@/routes/sessions';
import { index as sportsIndex } from '@/routes/sports';
import { index as tournamentTiersIndex } from '@/routes/tournament-tiers';
import { index as unitTypesIndex } from '@/routes/unit-types';
import { index as unitsIndex } from '@/routes/units';
import { index as usersIndex } from '@/routes/users';
import type { Auth, NavItem } from '@/types';

export default function SettingsLayout({ children }: PropsWithChildren) {
    const { t } = useTranslation();
    const { isRail } = useSectionMenuRail();
    const { auth } = usePage().props as { auth: Auth };
    const permissions = new Set(auth.permissions);
    const canManageReferenceData = permissions.has('reference_data.manage');
    const canManageUsers = permissions.has('users.manage');

    const accountNavItems: NavItem[] = [
        { title: t('Profile'), href: edit(), icon: User },
        { title: t('Security'), href: editSecurity(), icon: Lock },
        { title: t('Appearance'), href: editAppearance(), icon: Monitor },
    ];

    const referenceDataNavItems: NavItem[] = [
        { title: t('Organisation'), href: editOrganisation(), icon: Landmark },
        { title: t('Sessions'), href: sessionsIndex(), icon: CalendarDays },
        { title: t('Sports'), href: sportsIndex(), icon: Trophy },
        { title: t('Units'), href: unitsIndex(), icon: Building2 },
        {
            title: t('Unit Types'),
            href: unitTypesIndex(),
            icon: Tags,
        },
        {
            title: t('Statuses'),
            href: serviceStatusesIndex(),
            icon: CircleDot,
        },
        {
            title: t('Profile tabs'),
            href: editProfileTabs(),
            icon: PanelTop,
        },
        { title: t('Districts'), href: districtsIndex(), icon: LocateIcon },
        { title: t('Ranks'), href: ranksIndex(), icon: ChevronsUp },
        {
            title: t('Designations'),
            href: designationsIndex(),
            icon: BriefcaseIcon,
        },
        {
            title: t('Tournament Tiers'),
            href: tournamentTiersIndex(),
            icon: Medal,
        },
        {
            title: t('Game levels & competitions'),
            href: gameLevelsIndex(),
            icon: Layers,
        },
        { title: t('Points versions'), href: pointSchemesIndex(), icon: Star },
        {
            title: t('NIS Masters'),
            href: nisMastersIndex(),
            icon: GraduationCap,
        },
    ];

    const adminNavItems: NavItem[] = [
        { title: t('Users'), href: usersIndex(), icon: Users },
        { title: t('Roles'), href: rolesIndex(), icon: Shield },
    ];

    return (
        <div className="flex flex-1 flex-col py-6">
            <Heading
                title={t('Settings')}
                description={t('Manage your profile and account settings')}
            />

            <div className="flex flex-1 flex-col lg:flex-row lg:gap-4">
                <aside
                    className={cn(
                        'w-full shrink-0 lg:sticky lg:top-6 lg:flex lg:max-h-[calc(100svh-12rem)] lg:flex-col lg:self-start',
                        isRail ? 'lg:w-9' : 'lg:w-44',
                    )}
                >
                    <SectionMenuHeader
                        title={t('Settings')}
                        backStorageKey={SETTINGS_BACK_URL_KEY}
                    />
                    <nav
                        className={cn(
                            'relative mt-3 flex flex-col gap-0.5 lg:min-h-0 lg:overflow-y-auto',
                            isRail && 'lg:[scrollbar-width:none]',
                        )}
                        aria-label={t('Settings')}
                    >
                        <SideMenuGroup
                            title={t('Account')}
                            items={accountNavItems}
                        />
                        {canManageReferenceData && (
                            <SideMenuGroup
                                title={t('Reference Data')}
                                items={referenceDataNavItems}
                            />
                        )}
                        {canManageUsers && (
                            <SideMenuGroup
                                title={t('Administration')}
                                items={adminNavItems}
                            />
                        )}
                    </nav>
                </aside>

                <Separator className="my-6 lg:hidden" />

                {/* A page with a save bar fills the height, so that the bar stays at the bottom. */}
                <div className="flex min-w-0 flex-1 flex-col">
                    <section className="space-y-10 has-data-[slot=form-action-bar]:flex has-data-[slot=form-action-bar]:flex-1 has-data-[slot=form-action-bar]:flex-col">
                        {children}
                    </section>
                </div>
            </div>
        </div>
    );
}
