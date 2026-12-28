import { Link } from '@inertiajs/react';
import { Shield, Trophy, Users, UsersRound } from 'lucide-react';
import MemberController from '@/actions/App/Http/Controllers/MemberController';
import TeamController from '@/actions/App/Http/Controllers/TeamController';
import TournamentController from '@/actions/App/Http/Controllers/TournamentController';
import { ColorIcon } from '@/components/shared/color-icon';
import { Separator } from '@/components/ui/separator';
import { useTranslation } from '@/hooks/use-translation';
import { coachesUrl } from './helpers';
import type { DashboardPermissions } from './types';

export function QuickLinks({
    permissions,
}: {
    permissions: DashboardPermissions;
}) {
    const { t } = useTranslation();

    const links = [
        {
            label: t('Members'),
            href: MemberController.index.url(),
            icon: Users,
            visible: permissions.viewMembers,
        },
        {
            label: t('Coaches'),
            href: coachesUrl('active'),
            icon: UsersRound,
            visible: permissions.viewCoaches,
        },
        {
            label: t('Teams'),
            href: TeamController.index.url(),
            icon: Shield,
            visible: permissions.viewTeams,
        },
        {
            label: t('Tournaments'),
            href: TournamentController.index.url(),
            icon: Trophy,
            visible: permissions.viewTournaments,
        },
    ].filter((link) => link.visible);

    return (
        <div>
            <Separator className="mb-4" />
            <p className="mb-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                {t('Quick Links')}
            </p>
            <div className="flex flex-wrap gap-2">
                {links.map(({ label, href, icon }) => (
                    <Link
                        key={label}
                        href={href}
                        className="inline-flex items-center gap-1.5 rounded-lg border bg-card px-3 py-1.5 text-sm font-medium transition-colors hover:bg-accent"
                    >
                        <ColorIcon icon={icon} className="size-4" />
                        {label}
                    </Link>
                ))}
            </div>
        </div>
    );
}
