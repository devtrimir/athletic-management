import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { useTranslation } from '@/hooks/use-translation';
import { medalEmoji } from '@/lib/medals';

export type EvidenceSummaryItem = {
    medalType: string | null | undefined;
    eventName: string;
    tournamentName: string | undefined;
};

/** The first two events of a record, with the rest behind a "+N more" tooltip. */
export function EvidenceSummary({ items }: { items: EvidenceSummaryItem[] }) {
    const { t } = useTranslation();

    if (items.length === 0) {
        return <span className="text-xs text-muted-foreground">—</span>;
    }

    const firstTwo = items.slice(0, 2);
    const remaining = items.slice(2);

    return (
        <TooltipProvider>
            <div className="flex flex-wrap items-center gap-1.5">
                {firstTwo.map(
                    ({ medalType, eventName, tournamentName }, index) => (
                        <span
                            key={index}
                            title={
                                tournamentName
                                    ? `${tournamentName} · ${eventName}`
                                    : eventName
                            }
                            className="inline-flex max-w-[170px] items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-xs font-medium text-slate-700 shadow-2xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                        >
                            <span className="shrink-0">
                                {medalEmoji(medalType)}
                            </span>
                            <span className="truncate">{eventName}</span>
                        </span>
                    ),
                )}

                {remaining.length > 0 && (
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <span className="inline-flex cursor-pointer items-center rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300">
                                +{remaining.length} {t('more')}
                            </span>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs space-y-1.5 p-2 text-xs">
                            <p className="border-b border-border/50 pb-1 font-semibold text-muted-foreground">
                                {t('Additional events')}
                            </p>
                            {remaining.map(
                                (
                                    { medalType, eventName, tournamentName },
                                    index,
                                ) => (
                                    <div
                                        key={index}
                                        className="flex items-center gap-1.5 text-left"
                                    >
                                        <span>{medalEmoji(medalType)}</span>
                                        <span className="font-medium text-foreground">
                                            {eventName}
                                        </span>
                                        {tournamentName && (
                                            <span className="text-muted-foreground">
                                                ({tournamentName})
                                            </span>
                                        )}
                                    </div>
                                ),
                            )}
                        </TooltipContent>
                    </Tooltip>
                )}
            </div>
        </TooltipProvider>
    );
}
