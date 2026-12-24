import { CalendarDays } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { SheetTitle } from '@/components/ui/sheet';
import { useTranslation } from '@/hooks/use-translation';
import type { TeamPreview } from './types';

function Count({ value, label }: { value: number; label: string }) {
    return (
        <span>
            <span className="font-semibold">{value}</span> {label}
        </span>
    );
}

export function QuickViewHeader({
    data,
    sessionName,
    historical,
}: {
    data: TeamPreview;
    sessionName: string | null;
    historical: boolean;
}) {
    const { t } = useTranslation();

    return (
        <>
            <SheetTitle className="text-lg">{data.name}</SheetTitle>
            <div className="flex flex-wrap items-center gap-3 pt-1 text-sm text-muted-foreground">
                {data.sport && <span>{data.sport.name}</span>}
                {sessionName && <span>· {sessionName}</span>}
                {data.location_label && <span>· {data.location_label}</span>}
                <Badge
                    variant="secondary"
                    className={
                        historical
                            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                            : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    }
                >
                    <CalendarDays className="mr-1 h-3.5 w-3.5" />
                    {historical ? t('Archived session') : t('Active session')}
                </Badge>
            </div>
            <div className="flex gap-4 pt-1 text-sm">
                <Count value={data.players_count} label={t('players')} />
                <Count value={data.coaches_count} label={t('coaches')} />
            </div>
        </>
    );
}
