import type { ReactNode } from 'react';
import EventSearchController from '@/actions/App/Http/Controllers/Api/V1/EventSearchController';
import TournamentSearchController from '@/actions/App/Http/Controllers/Api/V1/TournamentSearchController';
import { OptionMultiSelect } from '@/components/option-multi-select';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { ListFilterField } from './filter-fields';
import { RemoteSearchFilter } from './remote-search-filter';
import type { MedalFilterOptions } from './use-medal-filter-options';
import type { MedalFiltersState } from './use-medal-filters';
import { YearFilterPill } from './year-filter-pill';

/**
 * The filters above the report. A list instead of one component, because
 * ListingLayout moves the ones that do not fit behind "More filters".
 */
export function useMedalFilterPills(
    state: MedalFiltersState,
    options: MedalFilterOptions,
): ReactNode[] {
    const { t } = useTranslation();
    const { filters } = state;
    const years = { year_from: filters.year_from, year_to: filters.year_to };
    const canSearchEvents =
        filters.tournament_ids.length > 0 || filters.sport_ids.length > 0;

    const pills = [
        <YearFilterPill key="year" state={state} />,
        <OptionMultiSelect
            key="session"
            value={filters.session_ids}
            onValueChange={state.chooseSessions}
            options={options.sessions}
            placeholder={t('All Sessions')}
            searchPlaceholder={t('Search sessions…')}
            className="h-8 w-44 text-xs"
        />,
        <ListFilterField
            key="tier"
            state={state}
            name="tier_ids"
            options={options.tiers}
            placeholder={t('All Tiers')}
            searchPlaceholder={t('Search tiers…')}
            className="h-8 w-40 text-xs"
        />,
        <RemoteSearchFilter
            key="tournament"
            selected={state.tournament}
            selectedIds={filters.tournament_ids}
            onSelect={state.chooseTournament}
            searchUrl={(search) =>
                TournamentSearchController.url({
                    query: {
                        q: search,
                        ...years,
                        session_ids: filters.session_ids,
                    },
                })
            }
            details={(tournament) => formatDate(tournament.date_from)}
            placeholder={t('Search tournament')}
            searchPlaceholder={t('Search tournaments…')}
            clearLabel={t('Clear tournament')}
            className="w-64"
            disabled={!state.yearLabel && filters.session_ids.length === 0}
        />,
        <OptionMultiSelect
            key="sport"
            value={filters.sport_ids}
            onValueChange={state.chooseSports}
            options={options.sports}
            placeholder={t('All Sports')}
            searchPlaceholder={t('Search sports…')}
            className="h-8 w-44 text-xs"
        />,
    ];

    if (canSearchEvents) {
        pills.push(
            <RemoteSearchFilter
                key="event"
                selected={state.event}
                selectedIds={filters.event_ids}
                onSelect={state.chooseEvent}
                searchUrl={(search) =>
                    EventSearchController.url({
                        query: {
                            q: search,
                            ...years,
                            sport_ids: filters.sport_ids,
                            tournament_ids: filters.tournament_ids,
                        },
                    })
                }
                details={(event) => event.tournament_name}
                placeholder={t('Search event')}
                searchPlaceholder={t('Search events…')}
                clearLabel={t('Clear event')}
                className="w-56"
            />,
        );
    }

    pills.push(
        <ListFilterField
            key="medal"
            state={state}
            name="medal_types"
            options={options.medals}
            placeholder={t('All Medals')}
            className="h-8 w-40 text-xs"
        />,
    );

    return pills;
}
