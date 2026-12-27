import { wonMedals } from '@/components/shared/promotions/medal-counts';
import type { PromotionMode } from '@/components/shared/promotions/types';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { useTranslation } from '@/hooks/use-translation';
import { medalEmoji } from '@/lib/medals';
import { cn } from '@/lib/utils';
import { isUsedElsewhere } from './evidence-options';
import type { EvidenceGroup } from './evidence-options';
import type { EvidenceOption } from './types';

/** One team's events at a tournament, with a checkbox for each event. */
export function EvidenceGroupCard({
    group,
    mode,
    promotionId,
    selectedKeys,
    onToggle,
}: {
    group: EvidenceGroup;
    mode: PromotionMode;
    promotionId: number | undefined;
    selectedKeys: string[];
    onToggle: (key: string) => void;
}) {
    const { tierCode, tournamentName, sessionName, teamName } =
        group.options[0];

    return (
        <div className="rounded-lg border bg-muted/20 p-3">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b pb-2">
                <div className="flex items-center gap-2">
                    {tierCode && (
                        <Badge
                            variant="outline"
                            className="h-5 px-1.5 text-[10px] font-bold"
                        >
                            {tierCode}
                        </Badge>
                    )}
                    <span className="text-xs font-bold text-foreground">
                        {tournamentName}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                        · {sessionName}
                    </span>
                </div>
                <Badge variant="secondary" className="h-5 text-[10px]">
                    {teamName}
                </Badge>
            </div>

            <div className="space-y-1.5">
                {group.options.map((option) => (
                    <EventOption
                        key={option.key}
                        option={option}
                        mode={mode}
                        isSelected={selectedKeys.includes(option.key)}
                        isUsed={isUsedElsewhere(option, mode, promotionId)}
                        onToggle={() => onToggle(option.key)}
                    />
                ))}
            </div>
        </div>
    );
}

function EventOption({
    option,
    mode,
    isSelected,
    isUsed,
    onToggle,
}: {
    option: EvidenceOption;
    mode: PromotionMode;
    isSelected: boolean;
    /** Already justifies another record of the same kind. */
    isUsed: boolean;
    onToggle: () => void;
}) {
    const { t } = useTranslation();
    const usedLabel =
        mode === 'reward' ? t('Already rewarded') : t('Already promoted');

    return (
        <label
            className={cn(
                'flex cursor-pointer items-center justify-between rounded-md border p-2 text-xs transition-colors',
                isSelected
                    ? 'border-primary/50 bg-primary/5 font-medium'
                    : 'hover:bg-muted/50',
                isUsed && 'cursor-not-allowed opacity-50',
            )}
        >
            <div className="flex items-center gap-2.5">
                <Checkbox
                    checked={isSelected}
                    onCheckedChange={onToggle}
                    disabled={isUsed}
                />
                <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground">
                            {option.eventName}
                        </span>
                        {option.eventType && (
                            <EventTypeBadge type={option.eventType} />
                        )}
                        {isUsed && (
                            <Badge
                                variant="outline"
                                className="h-4.5 px-1 text-[10px] text-muted-foreground"
                            >
                                {usedLabel}
                            </Badge>
                        )}
                    </div>
                    {option.playerNames.length > 0 && (
                        <p className="text-[11px] text-muted-foreground">
                            {t('Players')}: {option.playerNames.join(', ')}
                        </p>
                    )}
                </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
                {wonMedals(option.medalCounts).map(([type, count]) => (
                    <Badge
                        key={type}
                        variant="secondary"
                        className="h-5 px-1.5 text-[11px] font-semibold"
                    >
                        {medalEmoji(type)} {count}
                    </Badge>
                ))}
            </div>
        </label>
    );
}

function EventTypeBadge({ type }: { type: string }) {
    const { t } = useTranslation();

    if (type === 'team') {
        return (
            <Badge
                variant="outline"
                className="h-4.5 border-indigo-200 bg-indigo-50 px-1 text-[10px] text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/30 dark:text-indigo-200"
            >
                {t('Team')}
            </Badge>
        );
    }

    return (
        <Badge
            variant="outline"
            className="h-4.5 border-teal-200 bg-teal-50 px-1 text-[10px] text-teal-700 dark:border-teal-800 dark:bg-teal-950/30 dark:text-teal-200"
        >
            {t('Individual')}
        </Badge>
    );
}
