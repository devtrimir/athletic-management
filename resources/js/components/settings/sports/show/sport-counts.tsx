import { ListTree, Medal, Ruler } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { IconTile } from '@/components/shared/color-icon';
import { useTranslation } from '@/hooks/use-translation';
import type { Sport } from './types';

function CountCard({
    label,
    value,
    icon,
}: {
    label: string;
    value: number;
    icon: LucideIcon;
}) {
    return (
        <div className="rounded-lg border bg-card p-4">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <p className="text-sm text-muted-foreground">{label}</p>
                    <p className="mt-1 text-2xl font-semibold tabular-nums">
                        {value}
                    </p>
                </div>
                <IconTile icon={icon} />
            </div>
        </div>
    );
}

export function SportCounts({ sport }: { sport: Sport }) {
    const { t } = useTranslation();

    return (
        <div className="grid gap-3 md:grid-cols-3">
            <CountCard
                label={t('Events')}
                value={sport.sport_events_count}
                icon={ListTree}
            />
            <CountCard
                label={t('Variants')}
                value={sport.event_variants_count}
                icon={Medal}
            />
            <CountCard
                label={t('Weight categories')}
                value={sport.weight_categories_count}
                icon={Ruler}
            />
        </div>
    );
}
