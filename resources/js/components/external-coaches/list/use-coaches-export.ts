import { router } from '@inertiajs/react';
import { useState } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import { exportCoaches } from './export-coaches';
import type { ListedExternalCoach } from './types';

/** CSV file of the ticked coaches, or of all that match the filters when none is ticked. */
export function useCoachesExport(
    shownCoaches: ListedExternalCoach[],
    selectedIds: Set<number>,
) {
    const { t } = useTranslation();
    const [isLoading, setIsLoading] = useState(false);

    function exportCsv(): void {
        if (selectedIds.size > 0) {
            exportCoaches(
                shownCoaches.filter(({ id }) => selectedIds.has(id)),
                t,
            );

            return;
        }

        router.reload({
            only: ['allExternalCoaches'],
            onStart: () => setIsLoading(true),
            onSuccess: (page) =>
                exportCoaches(
                    page.props.allExternalCoaches as ListedExternalCoach[],
                    t,
                ),
            onFinish: () => setIsLoading(false),
        });
    }

    return { isLoading, exportCsv };
}
