import { X } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import type { ParticipantCandidate } from '../types';

const MAX_SHOWN = 6;

/** The first chosen people as small labels, and how many more there are. */
export function SelectedCandidates({
    candidates,
    onRemove,
}: {
    candidates: ParticipantCandidate[];
    onRemove: (memberId: number) => void;
}) {
    const { t } = useTranslation();
    const hiddenCount = candidates.length - MAX_SHOWN;

    if (candidates.length === 0) {
        return null;
    }

    return (
        <div className="border-b bg-background px-5 py-3">
            <div className="flex flex-wrap gap-2">
                {candidates
                    .slice(0, MAX_SHOWN)
                    .map(({ id, full_name, pno }) => (
                        <span
                            key={id}
                            className="inline-flex max-w-full items-center gap-1.5 rounded-md border bg-muted/50 px-2 py-1 text-xs"
                        >
                            <span className="truncate font-medium">
                                {full_name}
                            </span>
                            {pno && (
                                <span className="font-mono text-muted-foreground">
                                    {pno}
                                </span>
                            )}
                            <button
                                type="button"
                                className="text-muted-foreground hover:text-foreground"
                                onClick={() => onRemove(id)}
                            >
                                <X className="h-3.5 w-3.5" />
                                <span className="sr-only">{t('Remove')}</span>
                            </button>
                        </span>
                    ))}
                {hiddenCount > 0 && (
                    <span className="inline-flex items-center rounded-md border bg-muted/50 px-2 py-1 text-xs text-muted-foreground">
                        +{hiddenCount}
                    </span>
                )}
            </div>
        </div>
    );
}
