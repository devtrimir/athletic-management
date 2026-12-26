import type { MultiSelectOption } from '@/components/option-multi-select';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { rangeLabel } from './medal-query';
import type { MedalFilterOptions } from './use-medal-filter-options';
import type { MedalFiltersState } from './use-medal-filters';

/** The first two chosen names and the number of the others. */
function chosenNames(options: MultiSelectOption[], values: string[]): string {
    const names = options
        .filter((option) => values.includes(option.value))
        .map((option) => option.label);

    return names.length > 2
        ? `${names.slice(0, 2).join(', ')} +${names.length - 2}`
        : names.join(', ');
}

function dateRangeLabel(from: string, to: string): string | undefined {
    return rangeLabel(formatDate(from), formatDate(to));
}

/** Short summary of the filters that are set, also those of the closed panel. */
export function ActiveFilters({
    state: { filters, yearLabel, tournament, event, memberSearch },
    options,
}: {
    state: MedalFiltersState;
    options: MedalFilterOptions;
}) {
    const { t } = useTranslation();
    const entries = [
        ['Year', yearLabel],
        ['Session', chosenNames(options.sessions, filters.session_ids)],
        ['Tournament', tournament?.name],
        ['Event', event?.name],
        ['Sport', chosenNames(options.sports, filters.sport_ids)],
        ['Tier', chosenNames(options.tiers, filters.tier_ids)],
        ['Posting', chosenNames(options.units, filters.unit_ids)],
        ['Medal', chosenNames(options.medals, filters.medal_types)],
        ['Athlete', memberSearch],
        ['Gender', chosenNames(options.genders, filters.genders)],
        ['Rank', chosenNames(options.ranks, filters.rank_codes)],
        ['District', chosenNames(options.districts, filters.district_ids)],
        [
            'Player category',
            chosenNames(options.playerCategories, filters.player_categories),
        ],
        [
            'Player level',
            chosenNames(options.playerLevels, filters.player_levels),
        ],
        ['Status', chosenNames(options.statuses, filters.statuses)],
        ['Tournament name', filters.tournament_name],
        ['Venue', filters.venue],
        ['Date', dateRangeLabel(filters.date_from, filters.date_to)],
        ['Event name', filters.event_name],
        ['Event type', chosenNames(options.eventTypes, filters.event_types)],
        ['Discipline', chosenNames(options.disciplines, filters.disciplines)],
        [
            'Weight category',
            chosenNames(options.weightCategories, filters.weight_categories),
        ],
        [
            'Event gender class',
            chosenNames(options.genderClasses, filters.event_gender_classes),
        ],
        ['Position', rangeLabel(filters.position_from, filters.position_to)],
        ['Remarks', chosenNames(options.remarks, [filters.has_remarks])],
        ['Benefit', chosenNames(options.benefitTypes, filters.benefit_types)],
        [
            'Benefit date',
            dateRangeLabel(filters.benefit_date_from, filters.benefit_date_to),
        ],
        ['Order reference', filters.order_reference],
    ].filter(([, value]) => value);

    return (
        <div className="flex flex-wrap gap-1.5 text-xs text-muted-foreground">
            {entries.map(([label, value]) => (
                <span
                    key={label}
                    className="rounded-md border bg-muted/30 px-2 py-1"
                >
                    {`${t(label ?? '')}: ${value}`}
                </span>
            ))}
        </div>
    );
}
