import { namedOptions } from '@/components/data-table/filter-pill/filter-options';
import { OptionFilterPill } from '@/components/data-table/filter-pill/option-filter-pill';
import { TextFilterPill } from '@/components/data-table/filter-pill/text-filter-pill';
import { useTranslation } from '@/hooks/use-translation';
import { tierOptions } from '../filter-options';
import type { NamedOption, TierOption } from '../filter-options';
import type { AchievementHistoryState } from './use-achievement-history';

export type AchievementFilterLists = {
    sessions: NamedOption[];
    tournaments: NamedOption[];
    sports: NamedOption[];
    tiers: TierOption[];
    units: NamedOption[];
};

export function AchievementFilterPills({
    state: { filters, apply },
    lists,
}: {
    state: AchievementHistoryState;
    lists: AchievementFilterLists;
}) {
    const { t } = useTranslation();

    const choices = [
        {
            key: 'session_id',
            label: t('Session'),
            options: namedOptions(lists.sessions),
        },
        {
            key: 'tournament_id',
            label: t('Tournament'),
            options: namedOptions(lists.tournaments),
        },
        {
            key: 'sport_id',
            label: t('Sport'),
            options: namedOptions(lists.sports),
        },
        { key: 'tier_id', label: t('Tier'), options: tierOptions(lists.tiers) },
        {
            key: 'unit_id',
            label: t('Unit'),
            options: namedOptions(lists.units),
        },
    ] as const;

    const texts = [
        { key: 'member_name', label: t('Member name') },
        { key: 'pno', label: t('PNO') },
        { key: 'event_name', label: t('Event name') },
    ] as const;

    return (
        <>
            {choices.map(({ key, label, options }) => (
                <OptionFilterPill
                    key={key}
                    label={label}
                    options={options}
                    value={filters[key]}
                    onChange={(value) => apply({ [key]: value ?? '' })}
                    searchPlaceholder={t('Search…')}
                />
            ))}
            {texts.map(({ key, label }) => (
                <TextFilterPill
                    key={key}
                    label={label}
                    value={filters[key]}
                    placeholder={label}
                    onApply={(value) => apply({ [key]: value })}
                />
            ))}
        </>
    );
}
