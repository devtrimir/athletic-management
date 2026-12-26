import { MemberPerformanceTab } from '@/components/members/performance/member-performance-tab';
import { LoadError } from '@/components/shared/load-error';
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
import type { MemberPerformanceDetail } from './types';
import { useMemberSummary } from './use-member-summary';

export function MemberDetailDialog({
    url,
    open,
    onOpenChange,
    ranks,
}: {
    url: string | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    ranks: RankOption[];
}) {
    const { t } = useTranslation();
    const memberSummary = useMemberSummary(ranks);
    const {
        data: detail,
        error,
        loading,
    } = useQuickViewData<MemberPerformanceDetail>(url, open);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className="max-h-[90vh] overflow-y-auto sm:max-w-5xl"
                aria-describedby="member-performance-detail"
            >
                <DialogHeader>
                    <DialogTitle>
                        {detail?.member.full_name ?? t('Performance details')}
                    </DialogTitle>
                    <DialogDescription id="member-performance-detail">
                        {detail
                            ? memberSummary(detail.member) || t('Member')
                            : t('Player performance details')}
                    </DialogDescription>
                </DialogHeader>

                {loading && (
                    <div className="space-y-3">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-24 w-full" />
                        <Skeleton className="h-64 w-full" />
                    </div>
                )}

                {error && <LoadError />}

                {!loading && detail && (
                    <MemberPerformanceTab
                        performance={detail.performance}
                        showFilters={false}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}
