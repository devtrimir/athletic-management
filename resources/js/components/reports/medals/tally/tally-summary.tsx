import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import { CountBadge, DisplayOnlyBadge } from './count-badges';
import { countedMedals, tallyTotals } from './tally-totals';
import type { TallyMode, TallyRow } from './types';

const MODES = [
    { mode: 'tier', label: 'By Tier' },
    { mode: 'team', label: 'By Team Events' },
] as const;

/** Switch between all medals and team events, with the totals beside it. */
export function TallySummary({
    rows,
    mode,
    onModeChange,
}: {
    rows: TallyRow[];
    mode: TallyMode;
    onModeChange: (mode: TallyMode) => void;
}) {
    const { t } = useTranslation();
    const totals = tallyTotals(rows);

    return (
        <>
            <div className="inline-flex h-9 rounded-md border bg-background p-0.5">
                {MODES.map((option) => (
                    <button
                        key={option.mode}
                        type="button"
                        onClick={() => onModeChange(option.mode)}
                        className={cn(
                            'rounded px-3 text-xs font-medium transition-colors',
                            option.mode === mode
                                ? 'bg-primary text-primary-foreground shadow-sm'
                                : 'text-muted-foreground hover:text-foreground',
                        )}
                    >
                        {t(option.label)}
                    </button>
                ))}
            </div>

            {rows.length > 0 && (
                <div className="flex items-center gap-3 text-xs">
                    <span className="text-muted-foreground">
                        {t('Calculated total')}
                    </span>
                    <CountBadge value={countedMedals(totals)} strong />
                    {totals.display_only > 0 && (
                        <>
                            <span className="text-muted-foreground">
                                {t('Display only')}
                            </span>
                            <DisplayOnlyBadge value={totals.display_only} />
                        </>
                    )}
                </div>
            )}
        </>
    );
}
