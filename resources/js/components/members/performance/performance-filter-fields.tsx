import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useTranslation } from '@/hooks/use-translation';
import {
    ALL,
    CURRENT_SESSION,
    ledgerFilterOptions,
    MEDAL_OPTIONS,
    VIEW_OPTIONS,
} from './performance-filters';
import type { FilterOption, LedgerRow, PerformanceFilters } from './types';

function FilterSelect({
    value,
    onChange,
    allLabel,
    options,
    className = 'w-44',
}: {
    value: string;
    onChange: (value: string) => void;
    allLabel: string;
    options: FilterOption[];
    className?: string;
}) {
    return (
        <Select value={value} onValueChange={onChange}>
            <SelectTrigger className={className}>
                <SelectValue placeholder={allLabel} />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value={ALL}>{allLabel}</SelectItem>
                {options.map((option) => (
                    <SelectItem key={option.id} value={option.id}>
                        {option.name}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

export function PerformanceFilterFields({
    ledger,
    filters,
    onChange,
}: {
    ledger: LedgerRow[];
    filters: PerformanceFilters;
    onChange: (changes: Partial<PerformanceFilters>) => void;
}) {
    const { t } = useTranslation();
    const options = ledgerFilterOptions(ledger);
    const translated = (items: FilterOption[]): FilterOption[] =>
        items.map((item) => ({ ...item, name: t(item.name) }));

    return (
        <section className="space-y-3">
            <h3 className="text-sm font-semibold">{t('Filters')}</h3>
            <div className="flex flex-wrap gap-3">
                <FilterSelect
                    value={filters.session}
                    onChange={(session) => onChange({ session })}
                    allLabel={t('All Sessions')}
                    options={[
                        { id: CURRENT_SESSION, name: t('Current Session') },
                        ...options.sessions,
                    ]}
                />
                <FilterSelect
                    value={filters.sport}
                    onChange={(sport) => onChange({ sport })}
                    allLabel={t('All Sports')}
                    options={options.sports}
                />
                <FilterSelect
                    value={filters.tier}
                    onChange={(tier) => onChange({ tier })}
                    allLabel={t('All Tiers')}
                    options={options.tiers}
                />
                <FilterSelect
                    value={filters.medal}
                    onChange={(medal) => onChange({ medal })}
                    allLabel={t('All medals')}
                    options={translated(MEDAL_OPTIONS)}
                    className="w-40"
                />
                <FilterSelect
                    value={filters.award}
                    onChange={(award) => onChange({ award })}
                    allLabel={t('All awards')}
                    options={options.awards}
                />
                <FilterSelect
                    value={filters.view}
                    onChange={(view) => onChange({ view })}
                    allLabel={t('All rows')}
                    options={translated(VIEW_OPTIONS)}
                />
                <Input
                    type="date"
                    value={filters.dateFrom}
                    onChange={(event) =>
                        onChange({ dateFrom: event.target.value })
                    }
                    className="w-40"
                    aria-label={t('Date from')}
                />
                <Input
                    type="date"
                    value={filters.dateTo}
                    onChange={(event) =>
                        onChange({ dateTo: event.target.value })
                    }
                    className="w-40"
                    aria-label={t('Date to')}
                />
            </div>
        </section>
    );
}
