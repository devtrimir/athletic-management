import type { FilterOption } from '@/lib/filter-option';
import { FilterPill } from './filter-pill';
import { OptionList, SearchableOptionList } from './option-lists';

/** Pill that picks a single option. Pass `searchPlaceholder` for long lists. */
export function OptionFilterPill({
    label,
    options,
    value,
    onChange,
    searchPlaceholder,
    activeLabelClass,
}: {
    label: string;
    options: FilterOption[];
    value: string | null | undefined;
    onChange: (value: string | undefined) => void;
    searchPlaceholder?: string;
    /** For options that need more room than a name. */
    activeLabelClass?: string;
}) {
    const selected = value || undefined;
    const activeLabel =
        options.find((option) => option.value === selected)?.label ?? selected;

    return (
        <FilterPill
            label={label}
            activeLabel={activeLabel}
            activeLabelClass={activeLabelClass}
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
