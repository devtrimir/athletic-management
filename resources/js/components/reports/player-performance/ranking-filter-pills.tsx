import { DateRangePill } from '@/components/data-table/filter-pill/date-range-pill';
import { dateRangePresets } from '@/components/data-table/filter-pill/date-range-presets';
import { namedOptions } from '@/components/data-table/filter-pill/filter-options';
import { FilterPill } from '@/components/data-table/filter-pill/filter-pill';
import {
    MultiOptionList,
    OptionList,
} from '@/components/data-table/filter-pill/option-lists';
import { TextFilterPill } from '@/components/data-table/filter-pill/text-filter-pill';
import { MembersMultiSelect } from '@/components/members-multi-select';
import { useTranslation } from '@/hooks/use-translation';
import type { FilterOption } from '@/lib/filter-option';
import { tierOptions } from '../filter-options';
import type { NamedOption, TierOption } from '../filter-options';
import { DEFAULT_CHOICES } from './use-ranking-filters';
import type {
    ChoiceKey,
    ListKey,
    RankingFiltersState,
} from './use-ranking-filters';

export type RankingFilterLists = {
    sessions: NamedOption[];
    sports: NamedOption[];
    tiers: TierOption[];
    districts: NamedOption[];
    units: NamedOption[];
};

const GROUP_OPTIONS: FilterOption[] = [
    { value: 'sport', label: 'Sport' },
    { value: 'session', label: 'Session' },
    { value: 'tier', label: 'Tier' },
    { value: 'district', label: 'District' },
    { value: 'unit', label: 'Unit' },
    { value: 'member', label: 'Member' },
];

const CHOICES: { key: ChoiceKey; label: string; options: FilterOption[] }[] = [
    {
        key: 'limit',
        label: 'Top',
        options: [
            { value: '', label: 'All' },
            ...['10', '25', '50', '100'].map((limit) => ({
                value: limit,
                label: limit,
            })),
        ],
    },
    {
        key: 'group_by',
        label: 'Group by',
        options: [{ value: 'overall', label: 'Overall' }, ...GROUP_OPTIONS],
    },
    {
        key: 'subgroup_by',
        label: 'Subgroup',
        options: [{ value: 'none', label: 'No subgroup' }, ...GROUP_OPTIONS],
    },
    {
        key: 'ranking_scope',
        label: 'Ranking',
        options: [
            { value: 'within_group', label: 'Within group' },
            { value: 'overall', label: 'Overall' },
        ],
    },
];

/** The name of a single selected option, or how many are selected. */
function selectionLabel(
    options: FilterOption[],
    selected: string[],
): string | undefined {
    if (selected.length > 1) {
        return String(selected.length);
    }

    return options.find((option) => option.value === selected[0])?.label;
}

function ListPill({
    state,
    filterKey,
    label,
    options,
}: {
    state: RankingFiltersState;
    filterKey: ListKey;
    label: string;
    options: FilterOption[];
}) {
    const { t } = useTranslation();
    const selected = state.filters[filterKey];

    return (
        <FilterPill
            label={label}
            activeLabel={selectionLabel(options, selected)}
            onClear={() => state.apply({ [filterKey]: [] })}
        >
            <MultiOptionList
                options={options}
                value={selected}
                searchPlaceholder={t('Search…')}
                onChange={(value) => state.apply({ [filterKey]: value })}
            />
        </FilterPill>
    );
}

/** Shows as active only when it differs from the default. */
function ChoicePill({
    state,
    filterKey,
    label,
    options,
}: {
    state: RankingFiltersState;
    filterKey: ChoiceKey;
    label: string;
    options: FilterOption[];
}) {
    const fallback = DEFAULT_CHOICES[filterKey];
    const value = state.filters[filterKey];
    const selected = options.find((option) => option.value === value);

    return (
        <FilterPill
            label={label}
            activeLabel={value === fallback ? undefined : selected?.label}
            onClear={() => state.apply({ [filterKey]: fallback })}
        >
            <OptionList
                options={options}
                value={value}
                onSelect={(choice) =>
                    state.apply({ [filterKey]: choice ?? fallback })
                }
            />
        </FilterPill>
    );
}

function MembersPill({ state }: { state: RankingFiltersState }) {
    const { t } = useTranslation();
    const { selectedMembers } = state;

    return (
        <FilterPill
            label={t('Members')}
            activeLabel={
                selectedMembers.length > 0
                    ? String(selectedMembers.length)
                    : undefined
            }
            onClear={() => state.apply({ member_ids: [] })}
        >
            <div className="w-72 p-3">
                <MembersMultiSelect
                    value={selectedMembers}
                    onValueChange={(members) =>
                        state.apply({
                            member_ids: members.map(({ id }) => String(id)),
                        })
                    }
                />
            </div>
        </FilterPill>
    );
}

export function RankingFilterPills({
    state,
    lists,
}: {
    state: RankingFiltersState;
    lists: RankingFilterLists;
}) {
    const { t } = useTranslation();
    const { filters, apply } = state;

    return (
        <>
            <ListPill
                state={state}
                filterKey="session_ids"
                label={t('Sessions')}
                options={namedOptions(lists.sessions)}
            />
            <ListPill
                state={state}
                filterKey="sport_ids"
                label={t('Sports')}
                options={namedOptions(lists.sports)}
            />
            <ListPill
                state={state}
                filterKey="tier_ids"
                label={t('Tiers')}
                options={tierOptions(lists.tiers)}
            />
            <ListPill
                state={state}
                filterKey="district_ids"
                label={t('Districts')}
                options={namedOptions(lists.districts)}
            />
            <ListPill
                state={state}
                filterKey="unit_ids"
                label={t('Units')}
                options={namedOptions(lists.units)}
            />
            <MembersPill state={state} />
            <TextFilterPill
                label={t('Name')}
                value={filters.member_name}
                placeholder={t('Search by name or PNO…')}
                onApply={(value) => apply({ member_name: value })}
            />
            <TextFilterPill
                label={t('PNO')}
                value={filters.pno}
                placeholder={t('Search by PNO…')}
                onApply={(value) => apply({ pno: value })}
            />
            <DateRangePill
                label={t('Date')}
                from={filters.from_date}
                to={filters.to_date}
                onChange={(from, to) => apply({ from_date: from, to_date: to })}
                presets={dateRangePresets(t)}
            />
            {CHOICES.map(({ key, label, options }) => (
                <ChoicePill
                    key={key}
                    state={state}
                    filterKey={key}
                    label={t(label)}
                    options={options.map((option) => ({
                        value: option.value,
                        label: t(option.label),
                    }))}
                />
            ))}
        </>
    );
}
