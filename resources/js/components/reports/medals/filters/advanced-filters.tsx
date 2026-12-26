import type { ReactNode } from 'react';
import { OptionList } from '@/components/data-table/filter-pill/option-lists';
import { OptionMultiSelect } from '@/components/option-multi-select';
import { useTranslation } from '@/hooks/use-translation';
import { ListFilterField, TextFilterField } from './filter-fields';
import { ALL } from './medal-query';
import type { MedalFilterOptions } from './use-medal-filter-options';
import type { MedalFiltersState } from './use-medal-filters';

type Props = { state: MedalFiltersState; options: MedalFilterOptions };

function FilterGroup({
    title,
    children,
}: {
    title: string;
    children: ReactNode;
}) {
    return (
        <div className="space-y-3">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase">
                {title}
            </h3>
            {children}
        </div>
    );
}

function AthleteFilters({ state, options }: Props) {
    const { t } = useTranslation();

    return (
        <FilterGroup title={t('Athlete')}>
            <ListFilterField
                state={state}
                name="rank_codes"
                options={options.ranks}
                placeholder={t('All Ranks')}
                searchPlaceholder={t('Search ranks…')}
            />
            <ListFilterField
                state={state}
                name="district_ids"
                options={options.districts}
                placeholder={t('All Districts')}
                searchPlaceholder={t('Search districts…')}
            />
            <ListFilterField
                state={state}
                name="unit_ids"
                options={options.units}
                placeholder={t('All Units')}
                searchPlaceholder={t('Search units…')}
            />
            <ListFilterField
                state={state}
                name="genders"
                options={options.genders}
                placeholder={t('All Genders')}
            />
            <ListFilterField
                state={state}
                name="player_categories"
                options={options.playerCategories}
                placeholder={t('All Player Categories')}
            />
            <ListFilterField
                state={state}
                name="player_levels"
                options={options.playerLevels}
                placeholder={t('All Player Levels')}
            />
            <ListFilterField
                state={state}
                name="statuses"
                options={options.statuses}
                placeholder={t('All Statuses')}
            />
        </FilterGroup>
    );
}

function TournamentFilters({ state, options }: Props) {
    const { t } = useTranslation();
    const { venue } = state.filters;

    return (
        <FilterGroup title={t('Tournament')}>
            {/* The report takes one venue, so a new choice replaces the old one. */}
            <OptionMultiSelect
                value={venue ? [venue] : []}
                onValueChange={(value) =>
                    state.setFilter('venue', value.at(-1) ?? '')
                }
                options={options.venues}
                placeholder={t('All Venues')}
                searchPlaceholder={t('Search venues…')}
            />
            <TextFilterField
                state={state}
                name="tournament_name"
                placeholder={t('Tournament name')}
            />
            <div className="grid grid-cols-2 gap-2">
                <TextFilterField state={state} name="date_from" type="date" />
                <TextFilterField state={state} name="date_to" type="date" />
            </div>
        </FilterGroup>
    );
}

function EventFilters({ state, options }: Props) {
    const { t } = useTranslation();

    return (
        <FilterGroup title={t('Event')}>
            <ListFilterField
                state={state}
                name="disciplines"
                options={options.disciplines}
                placeholder={t('All Disciplines')}
                searchPlaceholder={t('Search disciplines…')}
            />
            <ListFilterField
                state={state}
                name="weight_categories"
                options={options.weightCategories}
                placeholder={t('All Weight Categories')}
                searchPlaceholder={t('Search weight categories…')}
            />
            <ListFilterField
                state={state}
                name="event_gender_classes"
                options={options.genderClasses}
                placeholder={t('All Event Gender Classes')}
            />
        </FilterGroup>
    );
}

function ResultFilters({ state, options }: Props) {
    const { t } = useTranslation();

    return (
        <FilterGroup title={t('Result & Benefit')}>
            <div className="grid grid-cols-2 gap-2">
                <TextFilterField
                    state={state}
                    name="position_from"
                    type="number"
                    min={1}
                    placeholder={t('Position from')}
                />
                <TextFilterField
                    state={state}
                    name="position_to"
                    type="number"
                    min={1}
                    placeholder={t('Position to')}
                />
            </div>
            <OptionList
                options={[
                    { value: '1', label: t('With remarks') },
                    { value: '0', label: t('Without remarks') },
                ]}
                value={state.filters.has_remarks}
                onSelect={(value) =>
                    state.setFilter('has_remarks', value ?? ALL)
                }
            />
            <ListFilterField
                state={state}
                name="benefit_types"
                options={options.benefitTypes}
                placeholder={t('All Benefits')}
            />
            <div className="grid grid-cols-2 gap-2">
                <TextFilterField
                    state={state}
                    name="benefit_date_from"
                    type="date"
                />
                <TextFilterField
                    state={state}
                    name="benefit_date_to"
                    type="date"
                />
            </div>
            <TextFilterField
                state={state}
                name="order_reference"
                placeholder={t('Order reference')}
            />
        </FilterGroup>
    );
}

/** The panel behind "Advanced filters". */
export function AdvancedFilters(props: Props) {
    return (
        <div className="grid max-h-[45svh] shrink-0 gap-4 overflow-y-auto rounded-xl border bg-muted/20 p-4 lg:grid-cols-4">
            <AthleteFilters {...props} />
            <TournamentFilters {...props} />
            <EventFilters {...props} />
            <ResultFilters {...props} />
        </div>
    );
}
