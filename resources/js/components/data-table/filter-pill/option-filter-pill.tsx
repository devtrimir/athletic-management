import type { FilterOption } from '@/components/shared/filter-select';
import { FilterPill } from './filter-pill';
import { OptionList, SearchableOptionList } from './option-lists';

/** Pill that picks a single option. Pass `searchPlaceholder` for long lists. */
export function OptionFilterPill({
    label,
    options,
    value,
    onChange,
    searchPlaceholder,
}: {
    label: string;
    options: FilterOption[];
    value: string | null | undefined;
    onChange: (value: string | undefined) => void;
    searchPlaceholder?: string;
}) {
    const selected = value || undefined;
    const activeLabel =
        options.find((option) => option.value === selected)?.label ?? selected;

    return (
        <FilterPill
            label={label}
            activeLabel={activeLabel}
            onClear={() => onChange(undefined)}
        >
            {searchPlaceholder ? (
                <SearchableOptionList
                    options={options}
                    value={selected}
                    onSelect={onChange}
                    searchPlaceholder={searchPlaceholder}
                />
            ) : (
                <OptionList
                    options={options}
                    value={selected}
                    onSelect={onChange}
                />
            )}
        </FilterPill>
    );
}
