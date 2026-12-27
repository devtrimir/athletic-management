import { Head } from '@inertiajs/react';
import { ReviewForm } from '@/components/external-coaching/performance/show/review-form';
import type { UpdateDetails } from '@/components/external-coaching/performance/show/types';
import { UpdatePanel } from '@/components/external-coaching/performance/show/update-panel';
import { useTranslation } from '@/hooks/use-translation';

export default function ExternalCoachPerformanceUpdatesShow({
    update,
    reviewActions,
    performanceLevels,
}: {
    update: UpdateDetails;
    reviewActions: string[];
    performanceLevels: string[];
}) {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('Review performance update')} />

            <div className="grid gap-5 py-4 sm:py-6 lg:grid-cols-[1fr_340px]">
                <UpdatePanel update={update} />
                {reviewActions.length > 0 && (
                    <ReviewForm
                        update={update}
                        reviewActions={reviewActions}
                        performanceLevels={performanceLevels}
                    />
                )}
            </div>
        </>
    );
}
