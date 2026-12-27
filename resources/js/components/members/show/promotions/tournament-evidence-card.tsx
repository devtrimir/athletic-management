import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useTranslation } from '@/hooks/use-translation';
import { eventTypeLabel } from './evidence-labels';
import { EvidenceResultBadge } from './evidence-result-badge';
import type { EvidenceOption, TournamentEvidenceGroup } from './types';

/** One tournament in the evidence picker, with a checkbox for each event. */
export function TournamentEvidenceCard({
    group,
    selected,
    onSelect,
}: {
    group: TournamentEvidenceGroup;
    selected: string[];
    onSelect: (keys: string[], isSelected: boolean) => void;
}) {
    const { t } = useTranslation();
    const keys = group.events.map((event) => event.key);
    const allSelected = keys.every((key) => selected.includes(key));

    return (
        <div className="overflow-hidden rounded-md border bg-card text-card-foreground shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/40 px-3 py-2">
                <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-foreground">
                        {group.tournamentName}
                    </span>
                    {group.sessionName && (
                        <Badge
                            variant="outline"
                            className="h-4 px-1.5 py-0 text-[10px] text-muted-foreground"
                        >
                            {group.sessionName}
                        </Badge>
                    )}
                    {group.tierCode && (
                        <Badge
                            variant="secondary"
                            className="h-4 px-1.5 py-0 text-[10px]"
                        >
                            {group.tierCode}
                        </Badge>
                    )}
                    {group.venue && (
                        <span className="hidden text-[11px] text-muted-foreground sm:inline">
                            📍 {group.venue}
                        </span>
                    )}
                </div>

                <Button
                    type="button"
                    variant={allSelected ? 'secondary' : 'ghost'}
                    size="sm"
                    onClick={() => onSelect(keys, !allSelected)}
                    className="h-6 px-2 text-[11px] font-normal"
                >
                    {allSelected
                        ? t('Deselect tournament')
                        : `${t('Select all')} (${group.events.length})`}
                </Button>
            </div>

            <div className="divide-y divide-border/50">
                {group.events.map((event) => (
                    <EventOption
                        key={event.key}
                        event={event}
                        isChecked={selected.includes(event.key)}
                        onCheckedChange={(isChecked) =>
                            onSelect([event.key], isChecked)
                        }
                    />
                ))}
            </div>
        </div>
    );
}

function EventOption({
    event,
    isChecked,
    onCheckedChange,
}: {
    event: EvidenceOption;
    isChecked: boolean;
    onCheckedChange: (isChecked: boolean) => void;
}) {
    const { t } = useTranslation();

    return (
        <label
            className={`flex cursor-pointer items-center justify-between gap-3 px-3 py-2 transition-colors hover:bg-muted/30 ${
                isChecked ? 'border-l-2 border-l-primary bg-primary/5' : ''
            }`}
        >
            <div className="flex min-w-0 items-center gap-2.5">
                <Checkbox
                    checked={isChecked}
                    onCheckedChange={(checked) =>
                        onCheckedChange(Boolean(checked))
                    }
                />
                <div className="flex min-w-0 items-center gap-2">
                    <EvidenceResultBadge
                        medalType={event.medalType}
                        position={event.position}
                    />
                    <span className="truncate text-xs font-medium text-foreground">
                        {event.eventName}
                    </span>
                    {event.genderClass && (
                        <span className="hidden text-[11px] text-muted-foreground md:inline">
                            ({event.genderClass})
                        </span>
                    )}
                    {event.discipline && (
                        <span className="hidden text-[11px] text-muted-foreground sm:inline">
                            · {event.discipline}
                        </span>
                    )}
                </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
                {event.eventType && (
                    <Badge
                        variant="outline"
                        className={
                            event.eventType === 'team'
                                ? 'border-indigo-200 bg-indigo-50 text-[10px] text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/30 dark:text-indigo-200'
                                : 'border-teal-200 bg-teal-50 text-[10px] text-teal-700 dark:border-teal-800 dark:bg-teal-950/30 dark:text-teal-200'
                        }
                    >
                        {eventTypeLabel(event.eventType, t)}
                    </Badge>
                )}
                {event.benefitsSummary && (
                    <Badge
                        variant="outline"
                        className="border-amber-200 bg-amber-50 text-[10px] text-amber-700 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
                    >
                        {event.benefitsSummary}
                    </Badge>
                )}
            </div>
        </label>
    );
}
