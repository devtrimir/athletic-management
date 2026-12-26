import { Link, usePage } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import { ClipboardCheck, TrendingUp } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type { HistoryTab } from './types';
import { queryOf } from './use-selected-month';

export function HistoryTabs({
    activeTab,
    links,
    counts,
}: {
    activeTab: HistoryTab;
    links: Record<HistoryTab, string>;
    counts: Record<HistoryTab, number>;
}) {
    const { t } = useTranslation();
    // Both tabs show the same month.
    const monthQuery = queryOf(usePage().url);

    return (
        <nav
            className="grid grid-cols-2 border-t bg-muted/20"
            aria-label={t('Athlete history sections')}
        >
            <TabLink
                icon={ClipboardCheck}
                label={t('Attendance')}
                href={links.attendance + monthQuery}
                count={counts.attendance}
                isActive={activeTab === 'attendance'}
            />
            <TabLink
                icon={TrendingUp}
                label={t('Performance')}
                href={links.performance + monthQuery}
                count={counts.performance}
                isActive={activeTab === 'performance'}
            />
        </nav>
    );
}

function TabLink({
    icon: Icon,
    label,
    href,
    count,
    isActive,
}: {
    icon: LucideIcon;
    label: string;
    href: string;
    count: number;
    isActive: boolean;
}) {
    return (
        <Link
            href={href}
            prefetch
            className={cn(
                'flex min-w-0 items-center justify-center gap-2 px-3 py-2.5 text-sm font-medium transition-colors sm:px-4',
                isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )}
        >
            <Icon className="size-4" />
            <span className="min-w-0 truncate">{label}</span>
            <Badge variant="secondary" className="ml-auto">
                {count}
            </Badge>
        </Link>
    );
}
