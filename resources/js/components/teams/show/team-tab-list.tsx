import { Link } from '@inertiajs/react';
import {
    History,
    LayoutDashboard,
    ShieldCheck,
    UserPlus,
    Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/use-translation';
import { teamTabUrl } from './tab-links';
import type { TeamProfileTab } from './tab-links';
import type { Counts } from './types';

type TabItem = {
    value: TeamProfileTab;
    label: string;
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
    const tabs: TabItem[] = [
        { value: 'overview', label: t('Overview'), icon: LayoutDashboard },
        {
            value: 'players',
            label: t('Players'),
            icon: Users,
            count: counts?.players_count,
        },
        {
            value: 'coaches',
            label: t('Coaches'),
            icon: UserPlus,
            count: counts?.coaches_count,
        },
        { value: 'incharge', label: t('Team Prabhari'), icon: ShieldCheck },
        { value: 'changelog', label: t('Change log'), icon: History },
    ];

    return (
        <div className="overflow-x-auto">
            <TabsList>
                {tabs.map(({ value, label, icon: Icon, count }) => (
                    <TabsTrigger key={value} value={value} asChild>
                        <Link
                            href={teamTabUrl(teamId, value, selectedSessionId)}
                            preserveScroll
                            prefetch
                        >
                            <Icon className="h-4 w-4 shrink-0" />
                            <span>{label}</span>
                            {count !== undefined ? (
                                <span className="rounded-full border border-muted bg-muted/80 px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                                    {count}
                                </span>
                            ) : null}
                        </Link>
                    </TabsTrigger>
                ))}
            </TabsList>
        </div>
    );
}
