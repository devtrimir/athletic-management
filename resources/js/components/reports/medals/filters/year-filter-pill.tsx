import { FilterPill } from '@/components/data-table/filter-pill/filter-pill';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTranslation } from '@/hooks/use-translation';
import type { MedalFiltersState } from './use-medal-filters';

const YEAR_FIELDS = [
    { key: 'year_from', label: 'From year', placeholder: 'e.g. 2019' },
    { key: 'year_to', label: 'To year', placeholder: 'e.g. 2026' },
] as const;

/** The years are typed first and take effect with "Apply". */
export function YearFilterPill({
    state: { yearDraft, setYearDraft, applyYears, yearLabel },
}: {
    state: MedalFiltersState;
}) {
    const { t } = useTranslation();
    const clear = () => applyYears({ year_from: '', year_to: '' });

    return (
        <FilterPill label={t('Year')} activeLabel={yearLabel} onClear={clear}>
            <div className="flex w-52 flex-col gap-3 p-3">
                {YEAR_FIELDS.map(({ key, label, placeholder }) => (
                    <div key={key} className="space-y-1">
                        <label className="text-xs text-muted-foreground">
                            {t(label)}
                        </label>
                        <Input
                            type="number"
                            min={1900}
                            max={2099}
                            placeholder={placeholder}
                            value={yearDraft[key]}
                            onChange={(event) =>
                                setYearDraft({
                                    ...yearDraft,
                                    [key]: event.target.value,
                                })
                            }
                            className="h-8 text-sm"
                        />
                    </div>
                ))}
                <div className="flex items-center justify-end gap-2 border-t pt-3">
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={clear}
                    >
                        {t('Clear')}
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        onClick={() => applyYears(yearDraft)}
                    >
                        {t('Apply')}
                    </Button>
                </div>
            </div>
        </FilterPill>
    );
}
