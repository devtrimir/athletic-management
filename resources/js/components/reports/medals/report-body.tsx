import type { ReactNode } from 'react';
import { LoadError } from '@/components/shared/load-error';
import { TabSkeleton } from '@/components/shared/tab-skeleton';
import { useTranslation } from '@/hooks/use-translation';

/** The table of the report, once there is something to show. */
export function ReportBody({
    loading,
    error,
    isEmpty,
    children,
}: {
    loading: boolean;
    error: boolean;
    isEmpty: boolean;
    children: ReactNode;
}) {
    const { t } = useTranslation();

    if (loading) {
        return (
            <TabSkeleton
                rows={5}
                rowClassName="h-10 w-full"
                className="space-y-2 rounded-xl border bg-card p-4"
            />
        );
    }

    if (error) {
        return <LoadError className="rounded-xl border bg-card p-6" />;
    }

    if (isEmpty) {
        return (
            <p className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
                {t('No data.')}
            </p>
        );
    }

    return children;
}
