import { History } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type { PerformanceUpdate } from './types';
import { UpdateRow } from './update-row';

export function RecentUpdates({
    updates,
    className,
}: {
    updates: PerformanceUpdate[];
    className?: string;
}) {
    const { t } = useTranslation();

    return (
        <section
            className={cn('rounded-lg border bg-card shadow-sm', className)}
        >
            <div className="flex items-center justify-between gap-3 border-b px-4 py-4 sm:px-5">
                <div>
                    <h2 className="text-sm font-semibold">
                        {t('Recent updates')}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                        {t(
                            'Latest submitted performance notes from this portal.',
                        )}
                    </p>
                </div>
                <Badge variant="secondary">{updates.length}</Badge>
            </div>

            {updates.length > 0 ? (
                <div className="divide-y">
                    {updates.map((update) => (
                        <UpdateRow key={update.id} update={update} />
                    ))}
                </div>
            ) : (
                <NoUpdates />
            )}
        </section>
    );
}

function NoUpdates() {
    const { t } = useTranslation();

    return (
        <div className="px-4 py-10 text-center sm:px-5">
            <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <History className="size-5" />
            </div>
            <h3 className="mt-3 text-sm font-medium">
                {t('No performance updates yet')}
            </h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
                {t(
                    'Submitted progress updates will appear here after you save them.',
                )}
            </p>
        </div>
    );
}
