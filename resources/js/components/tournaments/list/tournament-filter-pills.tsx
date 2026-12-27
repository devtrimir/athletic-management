import { namedOptions } from '@/components/data-table/filter-pill/filter-options';
import { FilterPill } from '@/components/data-table/filter-pill/filter-pill';
import { OptionFilterPill } from '@/components/data-table/filter-pill/option-filter-pill';
import { SearchableOptionList } from '@/components/data-table/filter-pill/option-lists';
import { useTranslation } from '@/hooks/use-translation';
import type { TournamentFilterLists } from './types';
import type { TournamentFiltersState } from './use-tournament-filters';

export function TournamentFilterPills({
    state: { filters, apply, isDefaultSession },
    lists: { sessions, tiers, sports },
}: {
    state: TournamentFiltersState;
    lists: TournamentFilterLists;
}) {
    const { t } = useTranslation();
    const sessionName = sessions.find(
        ({ id }) => String(id) === filters.session_id,
    )?.name;

    return (
        <>
            {/* The current session is always on, so it is part of the label and has no x. */}
            <FilterPill
                label={
                    isDefaultSession && sessionName
                        ? `${t('Session')} · ${sessionName}`
                        : t('Session')
                }
                activeLabel={isDefaultSession ? undefined : sessionName}
                onClear={() => apply({ session_id: undefined })}
            >
                <SearchableOptionList
                    options={namedOptions(sessions)}
                    value={filters.session_id ?? undefined}
                    searchPlaceholder={t('Search sessions…')}
                    onSelect={(value) => apply({ session_id: value })}
                />
            </FilterPill>
            <OptionFilterPill
                label={t('Tier')}
                options={tiers.map(({ id, label }) => ({
                    value: String(id),
                    label,
                }))}
                value={filters.tier_id}
                onChange={(value) => apply({ tier_id: value })}
                searchPlaceholder={t('Search…')}
            />
            <OptionFilterPill
                label={t('Sport')}
                options={namedOptions(sports)}
                value={filters.sport_id}
                onChange={(value) => apply({ sport_id: value })}
                searchPlaceholder={t('Search…')}
            />
        </>
    );
}
