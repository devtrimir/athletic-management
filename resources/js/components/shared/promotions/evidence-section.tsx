import { Trophy } from 'lucide-react';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';

/** Frame of the evidence picker: heading, number of chosen events and filters. */
export function EvidenceSection({
    description,
    selectedCount,
    filters,
    children,
}: {
    description: string;
    selectedCount: number;
    filters: ReactNode;
    children: ReactNode;
}) {
    const { t } = useTranslation();

    return (
        <div className="space-y-3.5 rounded-lg border bg-card p-4 shadow-2xs">
            <div className="flex flex-col gap-2 border-b pb-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex items-center gap-2">
                        <Trophy className="size-4 shrink-0 text-amber-500" />
                        <span className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                            {t('Supporting tournament evidence')}
                        </span>
                        <span className="font-bold text-destructive">*</span>
                        {selectedCount > 0 && (
                            <Badge
                                variant="default"
                                className="h-5 px-1.5 text-[11px] font-semibold"
                            >
                                {selectedCount} {t('selected')}
                            </Badge>
                        )}
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                        {description}
                    </p>
                </div>
                {filters}
            </div>
            {children}
        </div>
    );
}
