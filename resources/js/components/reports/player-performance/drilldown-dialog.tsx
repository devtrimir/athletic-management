import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useQuickViewData } from '@/hooks/use-quick-view-data';
import { useTranslation } from '@/hooks/use-translation';
import { DrilldownTable } from './drilldown-table';
import type { DrilldownRow } from './types';

export function DrilldownDialog({
    title,
    url,
    open,
    onOpenChange,
}: {
    title: string;
    url: string | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const { t } = useTranslation();
    const { data, loading } = useQuickViewData<{ rows: DrilldownRow[] }>(
        url,
        open,
    );

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-6xl">
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>
                        {t('Supporting performance rows')}
                    </DialogDescription>
                </DialogHeader>

                {loading ? (
                    <div className="space-y-2">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                ) : (
                    <DrilldownTable rows={data?.rows ?? []} />
                )}
            </DialogContent>
        </Dialog>
    );
}
