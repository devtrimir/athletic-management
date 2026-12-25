import { usePage } from '@inertiajs/react';
import { Download, Printer } from 'lucide-react';
import MedalsDetailController from '@/actions/App/Http/Controllers/Api/V1/MedalsDetailController';
import { Button } from '@/components/ui/button';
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
import type { RankOption } from '@/lib/ranks';
import type { MedalQuery, MedalRow } from '../types';
import {
    exportRelatedMedals,
    printRelatedMedals,
} from './related-medals-output';
import { RelatedMedalsTable } from './related-medals-table';

const MAX_ROWS = 50;

type Props = {
    title: string;
    description: string;
    /** Which medals to list. */
    query: MedalQuery;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    ranks: RankOption[];
};

/** Every medal of one tournament, event or athlete, opened from a single medal. */
export function RelatedMedalsDialog({
    title,
    description,
    query,
    open,
    onOpenChange,
    ranks,
}: Props) {
    const { t } = useTranslation();
    const { locale } = usePage().props;
    const { data, loading } = useQuickViewData<{
        data: MedalRow[];
        total: number;
    }>(
        MedalsDetailController.url({
            query: { ...query, per_page: String(MAX_ROWS) },
        }),
        open,
    );

    const rows = data?.data ?? [];
    const total = data?.total ?? 0;
    const hasRows = !loading && rows.length > 0;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className="gap-0 overflow-hidden p-0"
                style={{
                    width: '95vw',
                    maxWidth: '98vw',
                    height: '94vh',
                    maxHeight: '94vh',
                }}
            >
                <DialogHeader className="border-b px-5 pt-5 pb-3">
                    <DialogTitle className="text-base">{title}</DialogTitle>
                    <DialogDescription className="text-xs">
                        {description}
                    </DialogDescription>
                </DialogHeader>

                <div className="max-h-[76vh] overflow-y-auto p-4">
                    {loading && <RowsSkeleton />}
                    {!loading && !hasRows && (
                        <p className="py-10 text-center text-sm text-muted-foreground">
                            {t('No results')}
                        </p>
                    )}
                    {hasRows && total > MAX_ROWS && (
                        <p className="mb-2 text-xs text-muted-foreground">
                            {t('Showing first 50 of')} {total}
                        </p>
                    )}
                    {hasRows && (
                        <RelatedMedalsTable
                            rows={rows}
                            ranks={ranks}
                            locale={locale}
                        />
                    )}
                </div>

                {hasRows && (
                    <div className="flex items-center justify-between gap-2 border-t bg-muted/30 px-4 py-3">
                        <RecordCount shown={rows.length} total={total} />
                        <div className="flex gap-2">
                            <Button
                                size="sm"
                                variant="outline"
                                className="gap-1.5"
                                onClick={() =>
                                    exportRelatedMedals(
                                        rows,
                                        title,
                                        ranks,
                                        locale,
                                    )
                                }
                            >
                                <Download className="size-3.5" />
                                {t('Export CSV')}
                            </Button>
                            <Button
                                size="sm"
                                variant="outline"
                                className="gap-1.5"
                                onClick={() =>
                                    printRelatedMedals(
                                        rows,
                                        title,
                                        t,
                                        ranks,
                                        locale,
                                    )
                                }
                            >
                                <Printer className="size-3.5" />
                                {t('Print / PDF')}
                            </Button>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}

function RowsSkeleton() {
    return (
        <div className="space-y-2">
            {[1, 2, 3, 4].map((row) => (
                <Skeleton key={row} className="h-10 w-full" />
            ))}
        </div>
    );
}

function RecordCount({ shown, total }: { shown: number; total: number }) {
    const { t } = useTranslation();
    const text =
        total > shown
            ? t(':shown / :total records').replace(':shown', String(shown))
            : t(':total records');

    return (
        <span className="text-xs text-muted-foreground">
            {text.replace(':total', String(total))}
        </span>
    );
}
