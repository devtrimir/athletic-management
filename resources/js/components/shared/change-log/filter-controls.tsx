import { Search } from 'lucide-react';
import { distinctOptions } from '@/components/data-table/filter-pill/filter-options';
import { OptionFilterPill } from '@/components/data-table/filter-pill/option-filter-pill';
import { Input } from '@/components/ui/input';
import { useDebouncedSearch } from '@/hooks/use-listing-filters';
import { useTranslation } from '@/hooks/use-translation';
import { PERIODS, periodFilters } from './filters';
import type { ChangeLogFilters, FilterChoices } from './filters';

type FilterControlsProps = {
    filters: ChangeLogFilters;
    onChange: (patch: Partial<ChangeLogFilters>) => void;
    onClear: () => void;
    hasFilters: boolean;
    choices: FilterChoices;
};

function DateInput({
    label,
    value,
    onChange,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
}) {
    return (
        <label className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs text-muted-foreground">
            {label}
            <Input
                type="date"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className="h-7 w-32 border-0 bg-transparent px-0 py-0 text-xs"
            />
        </label>
    );
}

export function FilterControls({
    filters,
    onChange,
    onClear,
    hasFilters,
    choices,
}: FilterControlsProps) {
    const { t } = useTranslation();
    const [search, setSearch] = useDebouncedSearch(filters.search, (text) =>
        onChange({ search: text }),
    );

    /** The chosen value stays in the list, also when no entry has it. */
    function translatedOptions(values: string[], selected?: string) {
        const present = selected ? [...values, selected] : values;

        return [...new Set(present)].map((value) => ({
            value,
            label: t(value),
        }));
    }

    return (
        <>
            <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder={t('Search changes…')}
                    className="h-8 w-48 pl-7 text-xs"
                />
            </div>
            <OptionFilterPill
                label={t('Year')}
                options={distinctOptions(choices.years).reverse()}
                value={filters.year}
                onChange={(year) => onChange({ year })}
            />
            <OptionFilterPill
                label={t('Period')}
                options={PERIODS.map(({ value, label }) => ({
                    value,
                    label: t(label),
                }))}
                value={filters.period}
                onChange={(period) => onChange(periodFilters(period))}
            />
            <div className="flex items-center gap-2">
                <DateInput
                    label={t('From')}
                    value={filters.from}
                    onChange={(from) => onChange({ period: undefined, from })}
                />
                <DateInput
                    label={t('To')}
                    value={filters.to}
                    onChange={(to) => onChange({ period: undefined, to })}
                />
            </div>
            <OptionFilterPill
                label={t('Action')}
                options={translatedOptions(choices.actions, filters.action)}
                value={filters.action}
                onChange={(action) => onChange({ action })}
            />
            <OptionFilterPill
                label={t('Subject')}
                options={translatedOptions(choices.subjects, filters.subject)}
                value={filters.subject}
                onChange={(subject) => onChange({ subject })}
            />
            {hasFilters && (
                <button
                    type="button"
                    className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground"
                    onClick={onClear}
                >
                    {t('Clear filters')}
                </button>
            )}
        </>
    );
}
