import { FilterPill } from '@/components/data-table/filter-pill/filter-pill';
import { Input } from '@/components/ui/input';
import { useTranslation } from '@/hooks/use-translation';
import type { MemberFiltersState } from './use-member-filters';

function YearInput({
    placeholder,
    value,
    onChange,
    onApply,
}: {
    placeholder: string;
    value: string;
    onChange: (value: string) => void;
    onApply: () => void;
}) {
    return (
        <Input
            type="number"
            placeholder={placeholder}
            min={1950}
            max={new Date().getFullYear()}
            className="h-8 w-20 text-sm"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onBlur={onApply}
            onKeyDown={(event) => event.key === 'Enter' && onApply()}
        />
    );
}

export function JoiningYearFilter({
    filters,
    apply,
    joiningYears,
}: Pick<MemberFiltersState, 'filters' | 'apply' | 'joiningYears'>) {
    const { t } = useTranslation();
    const { yearFrom, setYearFrom, yearTo, setYearTo, clearYears } =
        joiningYears;
    const { joining_year_from: appliedFrom, joining_year_to: appliedTo } =
        filters;

    return (
        <FilterPill
            label={t('Joining year')}
            activeLabel={
                appliedFrom || appliedTo
                    ? `${appliedFrom ?? '…'}–${appliedTo ?? '…'}`
                    : undefined
            }
            onClear={() => {
                clearYears();
                apply({
                    joining_year_from: undefined,
                    joining_year_to: undefined,
                });
            }}
        >
            <div className="flex items-center gap-2 p-3">
                <YearInput
                    placeholder={t('From')}
                    value={yearFrom}
                    onChange={setYearFrom}
                    onApply={() =>
                        apply({ joining_year_from: yearFrom || undefined })
                    }
                />
                <span className="text-xs text-muted-foreground">–</span>
                <YearInput
                    placeholder={t('To')}
                    value={yearTo}
                    onChange={setYearTo}
                    onApply={() =>
                        apply({ joining_year_to: yearTo || undefined })
                    }
                />
            </div>
        </FilterPill>
    );
}
