import type { LucideIcon } from 'lucide-react';
import { Activity, MapPin, Users } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import type { DashboardSummary } from './types';

export function SummaryTiles({ summary }: { summary: DashboardSummary }) {
    const { t } = useTranslation();

    return (
        <section className="grid grid-cols-3 gap-2 sm:gap-3">
            <SummaryTile
                icon={Users}
                label={t('Assigned athletes')}
                value={summary.active_assignments}
            />
            <SummaryTile
                icon={Activity}
                label={t('Sports covered')}
                value={summary.sports_covered}
            />
            <SummaryTile
                icon={MapPin}
                label={t('Training venues')}
                value={summary.training_venues}
            />
        </section>
    );
}

function SummaryTile({
    icon: Icon,
    label,
    value,
}: {
    icon: LucideIcon;
    label: string;
    value: number;
}) {
    return (
        <div className="rounded-lg border bg-card p-3 shadow-sm sm:p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                <div className="min-w-0">
                    <div className="truncate text-[11px] leading-tight font-medium text-muted-foreground sm:text-xs">
                        {label}
                    </div>
                    <div className="mt-1 text-xl font-semibold tabular-nums sm:text-2xl">
                        {value}
                    </div>
                </div>
                <div className="hidden size-9 items-center justify-center rounded-md bg-muted text-muted-foreground sm:flex">
                    <Icon className="size-4" />
                </div>
            </div>
        </div>
    );
}
