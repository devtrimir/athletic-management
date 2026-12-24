import { Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    BriefcaseIcon,
    Building,
    Building2,
    CalendarDays,
    Layers,
    LocateIcon,
    Tags,
    Medal,
    Monitor,
    Shield,
    ShieldIcon,
    Trophy,
    User,
    Users,
} from 'lucide-react';
import type { PropsWithChildren } from 'react';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { SETTINGS_BACK_URL_KEY } from '@/hooks/use-is-settings-page';
import { useTranslation } from '@/hooks/use-translation';
import { cn, toUrl } from '@/lib/utils';
import { dashboard } from '@/routes';
import { edit as editAppearance } from '@/routes/appearance';
import { index as designationsIndex } from '@/routes/designations';
import { index as districtsIndex } from '@/routes/districts';
import { index as gameLevelsIndex } from '@/routes/game-levels';
import { index as nisMastersIndex } from '@/routes/nis-masters';
import { edit as editOrganisation } from '@/routes/organisation';
import { index as pointSchemesIndex } from '@/routes/point-schemes';
import { edit } from '@/routes/profile';
import { index as ranksIndex } from '@/routes/ranks';
import { index as rolesIndex } from '@/routes/roles';
import { edit as editSecurity } from '@/routes/security';
import { index as sessionsIndex } from '@/routes/sessions';
import { index as sportsIndex } from '@/routes/sports';
import { index as tournamentTiersIndex } from '@/routes/tournament-tiers';
import { index as unitTypesIndex } from '@/routes/unit-types';
import { index as unitsIndex } from '@/routes/units';
import { index as usersIndex } from '@/routes/users';
import type { Auth, NavItem } from '@/types';

function NavLink({ item, isActive }: { item: NavItem; isActive: boolean }) {
    return (
        <Link
            href={item.href}
            className={cn(
                'flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium transition-colors',
                isActive
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
            )}
        >
            {item.icon && <item.icon className="h-4 w-4 shrink-0" />}
            {item.title}
        </Link>
    );
}

/** Leaves Settings for the page the user came from, however many Settings tabs they opened since. */
function leaveSettings() {
    router.visit(
        sessionStorage.getItem(SETTINGS_BACK_URL_KEY) ?? dashboard.url(),
    );
}

export default function SettingsLayout({ children }: PropsWithChildren) {
    const { isCurrentOrParentUrl } = useCurrentUrl();
    const { t } = useTranslation();
    const { auth } = usePage().props as { auth: Auth };
    const permissions = new Set(auth.permissions);
    const canManageReferenceData = permissions.has('reference_data.manage');
    const canManageUsers = permissions.has('users.manage');

    const accountNavItems: NavItem[] = [
        { title: t('Profile'), href: edit(), icon: User },
        { title: t('Security'), href: editSecurity(), icon: Shield },
        { title: t('Appearance'), href: editAppearance(), icon: Monitor },
    ];

    const referenceDataNavItems: NavItem[] = [
        { title: t('Organisation'), href: editOrganisation(), icon: Building },
        { title: t('Sessions'), href: sessionsIndex(), icon: CalendarDays },
        { title: t('Sports'), href: sportsIndex(), icon: Trophy },
        { title: t('Units'), href: unitsIndex(), icon: Building2 },
        {
            title: t('Unit Types'),
            href: unitTypesIndex(),
            icon: Tags,
        },
        { title: t('Districts'), href: districtsIndex(), icon: LocateIcon },
        { title: t('Ranks'), href: ranksIndex(), icon: ShieldIcon },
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
        { title: t('Points versions'), href: pointSchemesIndex(), icon: Medal },
        { title: t('NIS Masters'), href: nisMastersIndex(), icon: Medal },
    ];

    const adminNavItems: NavItem[] = [
        { title: t('Users'), href: usersIndex(), icon: Users },
        { title: t('Roles'), href: rolesIndex(), icon: Shield },
    ];

    return (
        <div className="py-6">
            <Heading
                title={t('Settings')}
                description={t('Manage your profile and account settings')}
            />

            <div className="flex flex-col lg:flex-row lg:gap-4">
                <aside className="w-full shrink-0 lg:sticky lg:top-6 lg:flex lg:max-h-[calc(100svh-12rem)] lg:w-44 lg:flex-col lg:self-start">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="mb-3 shrink-0 self-start"
                        onClick={leaveSettings}
                        data-test="settings-back"
                    >
                        <ArrowLeft />
                        {t('Back')}
                    </Button>
                    <nav
                        className="flex flex-col gap-0.5 lg:min-h-0 lg:overflow-y-auto"
                        aria-label={t('Settings')}
                    >
                        <p className="px-2 pb-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                            {t('Account')}
                        </p>
                        {accountNavItems.map((item) => (
                            <NavLink
                                key={toUrl(item.href)}
                                item={item}
                                isActive={isCurrentOrParentUrl(item.href)}
                            />
                        ))}
                        {canManageReferenceData && (
                            <>
                                <p className="mt-4 px-2 pb-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                    {t('Reference Data')}
                                </p>
                                {referenceDataNavItems.map((item) => (
                                    <NavLink
                                        key={toUrl(item.href)}
                                        item={item}
                                        isActive={isCurrentOrParentUrl(
                                            item.href,
                                        )}
                                    />
                                ))}
                            </>
                        )}
                        {canManageUsers && (
                            <>
                                <p className="mt-4 px-2 pb-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                    {t('Administration')}
                                </p>
                                {adminNavItems.map((item) => (
                                    <NavLink
                                        key={toUrl(item.href)}
                                        item={item}
                                        isActive={isCurrentOrParentUrl(
                                            item.href,
                                        )}
                                    />
                                ))}
                            </>
                        )}
                    </nav>
                </aside>

                <Separator className="my-6 lg:hidden" />

                <div className="min-w-0 flex-1">
                    <section className="space-y-10">{children}</section>
                </div>
            </div>
        </div>
    );
}
