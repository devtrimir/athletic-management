import { Search } from 'lucide-react';
import { FilterSelect } from '@/components/shared/filter-select';
import { Input } from '@/components/ui/input';
import { useTranslation } from '@/hooks/use-translation';
import { MEDAL_TYPES } from '@/lib/medals';
import { sessionOptions, tierOptions } from './achievement-filters';
import type { AchievementFilters } from './achievement-filters';
import type { CoachAchievementGroup } from './types';

export function AchievementFilterFields({
    filters,
    onChange,
    groups,
}: {
    filters: AchievementFilters;
    onChange: (filters: AchievementFilters) => void;
    groups: CoachAchievementGroup[];
}) {
    const { t } = useTranslation();

    return (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_11rem_11rem_11rem]">
            <div className="relative">
                <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
                <Input
                    value={filters.search}
                    onChange={(event) =>
                        onChange({ ...filters, search: event.target.value })
                    }
                    placeholder={t('Search teams, events, players…')}
                    className="pl-9"
                />
            </div>
            <FilterSelect
                compact={false}
                value={filters.session}
                onChange={(session) => onChange({ ...filters, session })}
                placeholder={t('Session')}
                allLabel={t('All sessions')}
                options={sessionOptions(groups)}
            />
            <FilterSelect
                compact={false}
                value={filters.tier}
                onChange={(tier) => onChange({ ...filters, tier })}
                placeholder={t('Tier')}
                allLabel={t('All tiers')}
                options={tierOptions(groups, t('Unknown'))}
            />
            <FilterSelect
                compact={false}
                value={filters.medal}
                onChange={(medal) => onChange({ ...filters, medal })}
                placeholder={t('Medal')}
                allLabel={t('All medals')}
                options={MEDAL_TYPES.map((medal) => ({
                    value: medal,
                    label: t(medal),
                }))}
            />
        </div>
    );
}
