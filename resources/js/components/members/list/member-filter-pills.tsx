import type { ReactNode } from 'react';
import { namedOptions } from '@/components/data-table/filter-pill/filter-options';
import { OptionFilterPill } from '@/components/data-table/filter-pill/option-filter-pill';
import {
    genderItems,
    playerCategoryItems,
} from '@/components/members/form/options';
import { OptionMultiSelect } from '@/components/option-multi-select';
import { levelLabel } from './helpers';
import { JoiningYearFilter } from './joining-year-filter';
import type { MemberFilterLists } from './types';
import type { MemberFiltersState } from './use-member-filters';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

type OptionFilter = {
    key:
        | 'player_category'
        | 'player_level'
        | 'gender'
        | 'blood_group'
        | 'rank'
        | 'current_unit_id'
        | 'home_district_id'
        | 'posting_district_id';
    label: string;
    options: { value: string; label: string }[];
    searchPlaceholder?: string;
};

function optionFilters(
    { levels, ranks, units, districts }: MemberFilterLists,
    locale: string,
    t: (key: string) => string,
): OptionFilter[] {
    return [
        {
            key: 'player_category',
            label: t('Category'),
            options: playerCategoryItems(t),
        },
        {
            key: 'player_level',
            label: t('Level'),
            options: levels.map(({ code }) => ({
                value: code,
                label: levelLabel(code, levels, locale),
            })),
        },
        { key: 'gender', label: t('Gender'), options: genderItems(t) },
        {
            key: 'blood_group',
            label: t('Blood group'),
            options: BLOOD_GROUPS.map((group) => ({
                value: group,
                label: group,
            })),
        },
        {
            key: 'rank',
            label: t('Rank'),
            options: ranks.map(({ code, name }) => ({
                value: code,
                label: name,
            })),
            searchPlaceholder: t('Search ranks…'),
        },
        {
            key: 'current_unit_id',
            label: t('Posting'),
            options: namedOptions(units),
            searchPlaceholder: t('Search postings…'),
        },
        {
            key: 'home_district_id',
            label: t('Home district'),
            options: namedOptions(districts),
            searchPlaceholder: t('Search districts…'),
        },
        {
            key: 'posting_district_id',
            label: t('Posting district'),
            options: namedOptions(districts),
            searchPlaceholder: t('Search districts…'),
        },
    ];
}

/** One element per filter, because the list layout moves those that do not fit behind "More filters". */
export function memberFilterPills(
    { filters, apply, selectedSportIds, joiningYears }: MemberFiltersState,
    lists: MemberFilterLists,
    locale: string,
    t: (key: string) => string,
): ReactNode[] {
    return [
        ...optionFilters(lists, locale, t).map(({ key, ...pill }) => (
            <OptionFilterPill
                key={key}
                {...pill}
                value={filters[key]}
                onChange={(value) => apply({ [key]: value })}
            />
        )),
        <OptionMultiSelect
            key="playable_sport"
            value={selectedSportIds}
            onValueChange={(value) =>
                apply({ sport_id: undefined, sport_ids: value })
            }
            options={namedOptions(lists.sports)}
            placeholder={t('Playable sport')}
            searchPlaceholder={t('Search sports…')}
            className="h-8 w-48 text-xs"
        />,
        <JoiningYearFilter
            key="joining_year"
            filters={filters}
            apply={apply}
            joiningYears={joiningYears}
        />,
    ];
}
