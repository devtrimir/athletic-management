import { QuickViewSection } from '@/components/shared/quick-view-section';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { statusLabel } from '@/lib/service-status';
import type { StatusHistoryItem } from './types';

export function StatusHistorySection({
    history,
}: {
    history: StatusHistoryItem[];
}) {
    const { t } = useTranslation();

    if (history.length === 0) {
        return null;
    }

    return (
        <QuickViewSection title={t('Status history')}>
            <div className="space-y-3">
                {history.map((h, i) => (
                    <div key={i} className="flex gap-3 text-sm">
                        <div className="mt-0.5 flex flex-col items-center">
                            <span className="h-2.5 w-2.5 rounded-full border-2 border-primary bg-background" />
                            {i < history.length - 1 && (
                                <span className="mt-1 w-px flex-1 bg-border" />
                            )}
                        </div>
                        <div className="pb-3">
                            <span className="font-mono text-xs text-muted-foreground">
                                {formatDate(h.effective_on)}
                            </span>
                            <p className="font-semibold">
                                {statusLabel(h.status, t)}
                            </p>
                            {h.reason && (
                                <p className="text-muted-foreground">
                                    {h.reason}
                                </p>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </QuickViewSection>
    );
}
