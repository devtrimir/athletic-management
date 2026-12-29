import { Link } from '@inertiajs/react';
import {
    History,
    LayoutDashboard,
    ShieldCheck,
    UserPlus,
    Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { ColorIcon } from '@/components/shared/color-icon';
import { TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useIsTabShown } from '@/hooks/use-is-tab-shown';
import { useTranslation } from '@/hooks/use-translation';
import { TEAM_TAB_LABELS, teamTabUrl } from './tab-links';
import type { TeamProfileTab } from './tab-links';
import type { Counts } from './types';

type TabItem = {
    value: TeamProfileTab;
    icon: LucideIcon;
    count?: number;
};

export function TeamTabList({
    teamId,
    selectedSessionId,
    counts,
}: {
    teamId: number;
    selectedSessionId: number | null;
    counts?: Counts;
}) {
    const { t } = useTranslation();
    const isTabShown = useIsTabShown('teams');
    const allTabs: TabItem[] = [
        { value: 'overview', icon: LayoutDashboard },
        {
            value: 'players',
            icon: Users,
            count: counts?.players_count,
        },
        {
            value: 'coaches',
            icon: UserPlus,
            count: counts?.coaches_count,
        },
        { value: 'incharge', icon: ShieldCheck },
        { value: 'changelog', icon: History },
    ];
    const tabs = allTabs.filter(({ value }) => isTabShown(value));

    return (
        <TabsList>
            {tabs.map(({ value, icon, count }) => (
                <TabsTrigger key={value} value={value} asChild>
                    <Link
                        href={teamTabUrl(teamId, value, selectedSessionId)}
                        preserveScroll
                        prefetch
                    >
                        <ColorIcon icon={icon} className="size-4" />
                        <span>{t(TEAM_TAB_LABELS[value])}</span>
                        {count !== undefined ? (
                            <span className="rounded-full border border-muted bg-muted/80 px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                                {count}
                            </span>
                        ) : null}
                    </Link>
                </TabsTrigger>
            ))}
        </TabsList>
    );
}
