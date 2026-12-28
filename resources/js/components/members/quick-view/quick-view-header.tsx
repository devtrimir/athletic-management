import { usePage } from '@inertiajs/react';
import { Badge } from '@/components/ui/badge';
import { SheetTitle } from '@/components/ui/sheet';
import { useTranslation } from '@/hooks/use-translation';
import { resolveRankLabel } from '@/lib/ranks';
import { statusLabel } from '@/lib/service-status';
import type { MemberPreview } from './types';

const STATUS_VARIANT: Record<
    string,
    'default' | 'secondary' | 'destructive' | 'outline'
> = {
    ACTIVE: 'default',
    RESIGNED: 'outline',
    DISMISSED: 'destructive',
    DECEASED: 'secondary',
    RETIRED: 'secondary',
};

export function QuickViewHeader({ data }: { data: MemberPreview }) {
    const { t } = useTranslation();
    const { locale } = usePage().props as { locale: string };

    return (
        <>
            <SheetTitle className="text-lg">{data.full_name}</SheetTitle>
            <div className="flex flex-wrap items-center gap-2 pt-1">
                {data.pno && (
                    <span className="font-mono text-xs text-muted-foreground">
                        {data.pno}
                    </span>
                )}
                {data.rank && (
                    <span className="text-xs font-medium">
                        {resolveRankLabel(data.rank, data.ranks ?? [], locale)}
                    </span>
                )}
                <Badge
                    variant={STATUS_VARIANT[data.current_status] ?? 'outline'}
                    className="ml-auto"
                >
                    {statusLabel(data.current_status, t)}
                </Badge>
            </div>
        </>
    );
}
