import { DateRangePill } from '@/components/data-table/filter-pill/date-range-pill';
import { dateRangePresets } from '@/components/data-table/filter-pill/date-range-presets';
import { namedOptions } from '@/components/data-table/filter-pill/filter-options';
import { OptionFilterPill } from '@/components/data-table/filter-pill/option-filter-pill';
import { TextFilterPill } from '@/components/data-table/filter-pill/text-filter-pill';
import {
    genderItems,
    playerCategoryItems,
} from '@/components/members/form/options';
import { useTranslation } from '@/hooks/use-translation';
import { statusLabel } from '@/lib/service-status';
import { tierOptions } from '../filter-options';
import { REPORT_GROUPINGS } from './report-groupings';
import { STRENGTH } from './types';
import type { ReportFilterLists } from './types';
import type { ReportFilterState } from './use-report-filters';

export function ReportFilterPills({
    state: { values, apply, hasFilter },
    lists,
}: {
    state: ReportFilterState;
    lists: ReportFilterLists;
}) {
    const { t } = useTranslation();

    const groupings = REPORT_GROUPINGS[STRENGTH];

    const choices = [
        {
            key: 'group',
            label: t(groupings?.[values.group_by] ?? 'Group'),
            searchPlaceholder: t('Search…'),
            options: lists.groups,
        },
        {
            key: 'player_status',
            label: t('Athletes'),
            options: lists.playerStatuses.map((status) => ({
                value: status,
                label: t(status),
            })),
        },
        {
            key: 'player_level',
            label: t('Level'),
            options: lists.levels.map((level) => ({
                value: level,
                label: t(level),
            })),
        },
        {
            key: 'player_category',
            label: t('Category'),
            options: playerCategoryItems(t),
        },
        {
            key: 'gender',
            label: t('Gender'),
            options: genderItems(t),
        },
        {
            key: 'medal',
            label: t('Medal'),
            options: lists.medalWinners,
        },
        {
            key: 'year',
            label: t('Year'),
            options: lists.years,
        },
        {
            key: 'session_id',
            label: t('Sessions'),
            searchPlaceholder: t('Search sessions…'),
            options: namedOptions(lists.sessions),
        },
        {
            key: 'sport_id',
            label: t('Sports'),
            searchPlaceholder: t('Search sports…'),
            options: namedOptions(lists.sports),
        },
        {
            key: 'tier_id',
            label: t('Tiers'),
            searchPlaceholder: t('Search tiers…'),
            options: tierOptions(lists.tiers),
        },
        {
            key: 'tournament_id',
            label: t('Tournaments'),
            searchPlaceholder: t('Search tournaments…'),
            options: lists.tournaments,
        },
        {
            key: 'team_id',
            label: t('Teams'),
            searchPlaceholder: t('Search teams…'),
            options: lists.teams,
        },
        {
            key: 'external_coach_id',
            label: t('External coach'),
            searchPlaceholder: t('Search coaches…'),
            options: lists.externalCoaches,
        },
        {
            key: 'training_venue_id',
            label: t('Training venue'),
            searchPlaceholder: t('Search venues…'),
            options: lists.trainingVenues,
        },
        {
            key: 'posting',
            label: t('Posting'),
            searchPlaceholder: t('Search postings…'),
            options: lists.postings,
        },
        {
            key: 'role',
            label: t('Role'),
            options: [
                { value: 'ATHLETE', label: t('Athlete') },
                { value: 'COACH', label: t('Coach') },
            ],
        },
        {
            key: 'rank',
            label: t('Rank'),
            searchPlaceholder: t('Search ranks…'),
            options: lists.ranks.map(({ code, name }) => ({
                value: code,
                label: name,
            })),
        },
        {
            key: 'age_group',
            label: t('Age group'),
            options: lists.ageGroups,
        },
        {
            key: 'detail',
            label: t('Problem'),
            options: lists.details,
        },
        {
            key: 'status',
            label: t('Status'),
            options: lists.statuses.map((status) => ({
                value: status,
                label: statusLabel(status, t),
            })),
        },
    ].filter(({ key, options }) => hasFilter(key) && options.length > 0);

    const texts = [
        { key: 'event_name', label: t('Event name') },
        { key: 'order_reference', label: t('Order reference') },
    ].filter(({ key }) => hasFilter(key));

    return (
        <>
            {choices.map(({ key, ...choice }) => (
                <OptionFilterPill
                    key={key}
                    {...choice}
                    value={values[key]}
                    onChange={(value) => apply({ [key]: value })}
                />
            ))}
            {texts.map(({ key, label }) => (
                <TextFilterPill
                    key={key}
                    label={label}
                    value={values[key] ?? ''}
                    placeholder={label}
                    onApply={(value) => apply({ [key]: value })}
                />
            ))}
            {hasFilter('from_date') && (
                <DateRangePill
                    label={t('Date')}
                    from={values.from_date ?? ''}
                    to={values.to_date ?? ''}
                    onChange={(from, to) =>
                        apply({ from_date: from, to_date: to })
                    }
                    presets={dateRangePresets(t)}
                />
            )}
        </>
    );
}
