import { usePage } from '@inertiajs/react';
import { namedOptions } from '@/components/data-table/filter-pill/filter-options';
import {
    genderItems,
    playerCategoryItems,
    playerLevelItems,
} from '@/components/members/form/options';
import { useStatusOptions } from '@/hooks/use-status-options';
import { useTranslation } from '@/hooks/use-translation';
import { GENDER_CLASSES, genderClassLabel } from '@/lib/events';
import { MEDAL_TYPES } from '@/lib/medals';
import type { MedalFilterLists, Tier } from './types';

const BENEFIT_TYPES = [
    'PROMOTION',
    'OUT_OF_TURN_PROMOTION',
    'CASH_AWARD',
    'COMMENDATION',
    'NONE',
    'OTHER',
];

function tierName(tier: Tier, locale: string): string {
    return locale === 'en'
        ? tier.label_en || tier.label_hi || tier.code
        : tier.label_hi || tier.label_en || tier.code;
}

function textOptions(values: string[]) {
    return values.map((value) => ({ value, label: value }));
}

/** The choices of every filter of the medals report. */
export function useMedalFilterOptions(lists: MedalFilterLists) {
    const { t } = useTranslation();
    const statusOptions = useStatusOptions('members');
    const { locale = 'en' } = usePage().props as { locale?: string };

    function codeOptions(codes: readonly string[]) {
        return codes.map((code) => ({ value: code, label: t(code) }));
    }

    return {
        sessions: namedOptions(lists.sessions),
        sports: namedOptions(lists.sports),
        tiers: lists.tiers.map((tier) => ({
            value: String(tier.id),
            label: tierName(tier, locale),
        })),
        units: namedOptions(lists.units),
        districts: namedOptions(lists.districts),
        ranks: lists.ranks.map(({ code, name }) => ({
            value: code,
            label: name,
        })),
        venues: textOptions(lists.venues),
        disciplines: textOptions(lists.disciplines),
        weightCategories: textOptions(lists.weightCategories),
        medals: codeOptions(MEDAL_TYPES),
        genders: genderItems(t),
        playerCategories: playerCategoryItems(t),
        playerLevels: playerLevelItems(t),
        statuses: statusOptions.forFilter,
        genderClasses: GENDER_CLASSES.map((value) => ({
            value,
            label: genderClassLabel(value, t),
        })),
        eventTypes: [
            { value: 'individual', label: t('Individual') },
            { value: 'team', label: t('Team') },
        ],
        remarks: [
            { value: '1', label: t('With remarks') },
            { value: '0', label: t('Without remarks') },
        ],
        benefitTypes: codeOptions(BENEFIT_TYPES),
    };
}

export type MedalFilterOptions = ReturnType<typeof useMedalFilterOptions>;
