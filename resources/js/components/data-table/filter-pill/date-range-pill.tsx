import { Input } from '@/components/ui/input';
import { formatDate } from '@/lib/dates';
import type { DateRangePreset } from './date-range-presets';
import { FilterPill } from './filter-pill';

/** Date range pill with optional quick presets (inclusive ISO dates). */
export function DateRangePill({
    label,
    from,
    to,
    onChange,
    presets = [],
}: {
    label: string;
    from: string;
    to: string;
    onChange: (from: string, to: string) => void;
    presets?: DateRangePreset[];
}) {
    return (
        <FilterPill
            label={label}
            activeLabel={
                from || to
                    ? `${formatDate(from, '…')} – ${formatDate(to, '…')}`
                    : undefined
            }
            activeLabelClass="max-w-44"
            onClear={() => onChange('', '')}
        >
            <div className="space-y-2 p-3">
                <div className="flex items-center gap-2">
                    <Input
                        type="date"
                        className="h-8 w-36 text-sm"
                        value={from}
                        max={to || undefined}
                        onChange={(event) => onChange(event.target.value, to)}
                    />
                    <span className="text-xs text-muted-foreground">–</span>
                    <Input
                        type="date"
                        className="h-8 w-36 text-sm"
                        value={to}
                        min={from || undefined}
                        onChange={(event) => onChange(from, event.target.value)}
                    />
                </div>
                {presets.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                        {presets.map((preset) => (
                            <button
                                key={preset.label}
                                type="button"
                                className="rounded-md border px-2 py-0.5 text-xs hover:bg-accent"
                                onClick={() => onChange(...preset.range())}
                            >
                                {preset.label}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </FilterPill>
    );
}
