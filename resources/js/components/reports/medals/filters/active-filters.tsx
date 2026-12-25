import type { MultiSelectOption } from '@/components/option-multi-select';
import { useTranslation } from '@/hooks/use-translation';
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

/** Short summary of the main filters that are set. */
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
        ['Gender', chosenNames(options.genders, filters.genders)],
        ['Athlete', memberSearch],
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
