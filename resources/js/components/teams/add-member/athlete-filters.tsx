import { FilterSelect } from '@/components/shared/filter-select';
import type { SportOption } from '@/components/teams/show/types';
import { useTranslation } from '@/hooks/use-translation';
import { PLAYER_CATEGORIES, playerCategoryLabel } from '@/lib/player-category';
import type { AddMember } from './use-add-member';

const LEVELS = [
    { value: 'ZONAL', label: 'Zonal' },
    { value: 'NATIONAL', label: 'National' },
    { value: 'INTERNATIONAL', label: 'International' },
    { value: 'AIPSC', label: 'AIPSC' },
];

export function AthleteFilters({
    addMember,
    sports,
}: {
    addMember: AddMember;
    sports: SportOption[];
}) {
    const { t } = useTranslation();
    const { filters, changeFilters } = addMember;

    return (
        <div className="rounded-lg border border-sky-200/70 bg-sky-50/60 p-3 dark:border-sky-900/40 dark:bg-sky-950/40">
            <p className="mb-2 text-xs font-medium tracking-wide text-sky-700 dark:text-sky-200">
                {t('Filter available athletes')}
            </p>
            <div className="flex flex-wrap gap-2">
                <FilterSelect
                    value={filters.sport}
                    onChange={(sport) => changeFilters({ sport })}
                    placeholder={t('Sport')}
                    allLabel={t('All sports')}
                    options={sports.map(({ id, name }) => ({
                        value: String(id),
                        label: name,
                    }))}
                    className="min-w-32"
                />
                <FilterSelect
                    value={filters.category}
                    onChange={(category) => changeFilters({ category })}
                    placeholder={t('Category')}
                    allLabel={t('All categories')}
                    options={PLAYER_CATEGORIES.map((category) => ({
                        value: category,
                        label: playerCategoryLabel(category, t),
                    }))}
                    className="min-w-28"
                />
                <FilterSelect
                    value={filters.level}
                    onChange={(level) => changeFilters({ level })}
                    placeholder={t('Level')}
                    allLabel={t('All levels')}
                    options={LEVELS.map(({ value, label }) => ({
                        value,
                        label: t(label),
                    }))}
                    className="min-w-28"
                />
            </div>
        </div>
    );
}
