import type { MemberOption } from '@/components/member-picker';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { useTranslation } from '@/hooks/use-translation';
import { playerCategoryLabel } from '@/lib/player-category';
import { cn } from '@/lib/utils';

/** One athlete in the list. A click anywhere on the row selects it. */
export function AthleteRow({
    athlete,
    selected,
    onToggle,
}: {
    athlete: MemberOption;
    selected: boolean;
    onToggle: () => void;
}) {
    const { t } = useTranslation();

    return (
        <div
            onClick={onToggle}
            className={cn(
                'flex cursor-pointer items-center justify-between gap-3 rounded-md p-2 transition-colors',
                selected
                    ? 'bg-sky-50/90 dark:bg-sky-950/60'
                    : 'hover:bg-accent/60',
            )}
        >
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
                {/* Without stopPropagation the row would toggle it back. */}
                <Checkbox
                    checked={selected}
                    onCheckedChange={onToggle}
                    onClick={(event) => event.stopPropagation()}
                />
                <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-medium">
                            {athlete.full_name}
                        </span>
                        {athlete.pno && (
                            <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground">
                                {athlete.pno}
                            </span>
                        )}
                    </div>
                    <div className="mt-0.5 flex flex-wrap gap-1.5">
                        {athlete.player_category && (
                            <Badge
                                variant="secondary"
                                className="h-4 px-1.5 py-0 text-[10px]"
                            >
                                {playerCategoryLabel(
                                    athlete.player_category,
                                    t,
                                )}
                            </Badge>
                        )}
                        {athlete.player_level && (
                            <Badge
                                variant="outline"
                                className="h-4 px-1.5 py-0 text-[10px]"
                            >
                                {t(athlete.player_level)}
                            </Badge>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
