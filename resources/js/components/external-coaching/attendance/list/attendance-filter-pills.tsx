import { DateRangePill } from '@/components/data-table/filter-pill/date-range-pill';
import { namedOptions } from '@/components/data-table/filter-pill/filter-options';
import { FilterPill } from '@/components/data-table/filter-pill/filter-pill';
import { OptionFilterPill } from '@/components/data-table/filter-pill/option-filter-pill';
import { OptionList } from '@/components/data-table/filter-pill/option-lists';
import { TextFilterPill } from '@/components/data-table/filter-pill/text-filter-pill';
import { useTranslation } from '@/hooks/use-translation';
import { isoDate } from '@/lib/dates';
import { REVIEW_QUEUES, activeQueue, queueFilters } from './review-queue';
import type { AttendanceFiltersState } from './use-attendance-filters';

type NamedItem = { id: number; name: string };

type FilteredMember = { id: number; full_name: string } | null;

export type AttendanceFilterLists = {
    filteredMember: FilteredMember;
    externalCoaches: NamedItem[];
    trainingVenues: NamedItem[];
    sports: NamedItem[];
    attendanceStatuses: string[];
    geoStatuses: string[];
    reviewStatuses: string[];
};

export function AttendanceFilterPills({
    state: { filters, apply },
    lists,
}: {
    state: AttendanceFiltersState;
    lists: AttendanceFilterLists;
}) {
    const { t } = useTranslation();

    const recordFilters = [
        {
            key: 'external_coach_id',
            label: t('Coach'),
            items: lists.externalCoaches,
            searchPlaceholder: t('Search coach'),
        },
        {
            key: 'training_venue_id',
            label: t('Venue'),
            items: lists.trainingVenues,
            searchPlaceholder: t('Search venue'),
        },
        {
            key: 'sport_id',
            label: t('Sport'),
            items: lists.sports,
            searchPlaceholder: t('Search by sport'),
        },
    ] as const;

    const statusFilters = [
        {
            key: 'attendance_status',
            label: t('Attendance'),
            statuses: lists.attendanceStatuses,
        },
        {
            key: 'geo_status',
            label: t('Geo status'),
            statuses: lists.geoStatuses,
        },
        {
            key: 'review_status',
            label: t('Review status'),
            statuses: lists.reviewStatuses,
        },
    ] as const;

    return (
        <>
            <OptionFilterPill
                label={t('Review queue')}
                options={REVIEW_QUEUES.map(({ value, label }) => ({
                    value,
                    label: t(label),
                }))}
                value={activeQueue(filters)}
                onChange={(queue) => apply(queueFilters(queue, filters))}
            />
            <DateRangePill
                label={t('Date')}
                from={filters.date_from ?? ''}
                to={filters.date_to ?? ''}
                presets={datePresets(t)}
                onChange={(date_from, date_to) => apply({ date_from, date_to })}
            />
            {recordFilters.map(({ key, label, items, searchPlaceholder }) => (
                <OptionFilterPill
                    key={key}
                    label={label}
                    options={namedOptions(items)}
                    value={filters[key]}
                    onChange={(id) => apply({ [key]: id ?? null })}
                    searchPlaceholder={searchPlaceholder}
                />
            ))}
            <MemberFilterPill
                state={{ filters, apply }}
                filteredMember={lists.filteredMember}
            />
            {statusFilters.map(({ key, label, statuses }) => (
                <StatusFilterPill
                    key={key}
                    label={label}
                    statuses={statuses}
                    value={filters[key]}
                    onChange={(status) => apply({ [key]: status })}
                />
            ))}
        </>
    );
}

/** Shows the athlete whose page opened the list; without one, a member can be searched. */
function MemberFilterPill({
    state: { filters, apply },
    filteredMember,
}: {
    state: Pick<AttendanceFiltersState, 'filters' | 'apply'>;
    filteredMember: FilteredMember;
}) {
    const { t } = useTranslation();

    if (filters.member_id) {
        return (
            <OptionFilterPill
                label={t('Member')}
                options={
                    filteredMember
                        ? [
                              {
                                  value: String(filteredMember.id),
                                  label: filteredMember.full_name,
                              },
                          ]
                        : []
                }
                value={filters.member_id}
                onChange={(member_id) =>
                    apply({ member_id: member_id ?? null })
                }
                activeLabelClass="max-w-48"
            />
        );
    }

    return (
        <TextFilterPill
            label={t('Member')}
            value={filters.member_query ?? ''}
            placeholder={t('Name, code, or PNO')}
            onApply={(member_query) => apply({ member_query })}
        />
    );
}

/**
 * The list has only the statuses that occur in the records, so the label of
 * the chosen one cannot come from the list, as it does in OptionFilterPill.
 */
function StatusFilterPill({
    label,
    statuses,
    value,
    onChange,
}: {
    label: string;
    statuses: string[];
    value: string | null;
    onChange: (status: string | null) => void;
}) {
    const { t } = useTranslation();

    return (
        <FilterPill
            label={label}
            activeLabel={value ? t(value) : undefined}
            onClear={() => onChange(null)}
        >
            <OptionList
                options={statuses.map((status) => ({
                    value: status,
                    label: t(status),
                }))}
                value={value ?? undefined}
                onSelect={(status) => onChange(status ?? null)}
            />
        </FilterPill>
    );
}

/** Ranges that all end today. */
function datePresets(t: (key: string) => string) {
    const untilToday = (start: Date): [string, string] => [
        isoDate(start),
        isoDate(new Date()),
    ];

    return [
        { label: t('Today'), range: () => untilToday(new Date()) },
        {
            label: t('This week'),
            range: () => {
                const monday = new Date();
                monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));

                return untilToday(monday);
            },
        },
        {
            label: t('This month'),
            range: () => {
                const firstDay = new Date();
                firstDay.setDate(1);

                return untilToday(firstDay);
            },
        },
    ];
}
