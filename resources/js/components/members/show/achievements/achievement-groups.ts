import { formatDate, parseDateValue } from '@/lib/dates';
import type {
    AchievementBenefitRow,
    AchievementFilters,
    ParticipationEntry,
    ParticipationGroup,
    PromotionRow,
} from './types';

type Translate = (key: string) => string;

/** Promotions by the record cited as evidence, keyed as "type:id". */
export type PromotionLookup = Map<string, PromotionRow[]>;

export function buildPromotionLookup(
    promotions: PromotionRow[],
): PromotionLookup {
    const lookup: PromotionLookup = new Map();

    for (const promotion of promotions) {
        for (const evidence of promotion.evidences) {
            const key = `${evidence.type}:${evidence.evidence_id}`;

            lookup.set(key, [...(lookup.get(key) ?? []), promotion]);
        }
    }

    return lookup;
}

/** Promotions that cite this participation or its achievement, each once. */
export function promotionsFor(
    participation: ParticipationEntry,
    lookup: PromotionLookup,
): PromotionRow[] {
    const byParticipation =
        lookup.get(`participation:${participation.id}`) ?? [];
    const byAchievement = participation.achievement
        ? (lookup.get(`achievement:${participation.achievement.id}`) ?? [])
        : [];
    const unique = new Map<number, PromotionRow>();

    for (const promotion of [...byParticipation, ...byAchievement]) {
        unique.set(promotion.id, promotion);
    }

    return Array.from(unique.values());
}

export function benefitTypes(
    benefits: AchievementBenefitRow[] | undefined,
    promotions: PromotionRow[],
): string[] {
    const types = (benefits ?? []).map((benefit) => benefit.benefit_type);

    for (const promotion of promotions) {
        if (promotion.to_rank && promotion.to_rank !== promotion.from_rank) {
            types.push('PROMOTION');
        }

        if (promotion.cash_reward_amount) {
            types.push('CASH_AWARD');
        }
    }

    return [...new Set(types)];
}

/** Cash amounts with their dates, such as "₹5000 · 01/05/2026". */
export function prizeMoney(
    benefits: AchievementBenefitRow[] | undefined,
    promotions: PromotionRow[],
): string[] {
    const payments = [
        ...(benefits ?? []).map((benefit) => ({
            amount: benefit.cash_amount,
            date: benefit.benefit_date,
        })),
        ...promotions.map((promotion) => ({
            amount: promotion.cash_reward_amount,
            date: promotion.cash_reward_date,
        })),
    ];

    return payments
        .filter((payment) => payment.amount)
        .map((payment) =>
            [`₹${payment.amount}`, formatDate(payment.date)]
                .filter(Boolean)
                .join(' · '),
        );
}

/** Medals won, leaving out tournaments of the "Other" tier. */
export function countMedals(
    results: { tierCode: string | null; medalType: string | undefined }[],
) {
    const counts = { GOLD: 0, SILVER: 0, BRONZE: 0, MERIT: 0 };

    for (const { tierCode, medalType } of results) {
        const medal = medalType?.toUpperCase();

        if (tierCode?.toUpperCase() !== 'OTHER' && medal && medal in counts) {
            counts[medal as keyof typeof counts] += 1;
        }
    }

    return counts;
}

function isCurrentSession(session: ParticipationGroup['session']): boolean {
    // Some responses send the flag as 1 or '1' instead of a boolean.
    const flag: unknown = session.is_current;

    return flag === true || flag === 1 || flag === '1';
}

function matchesSession(
    session: ParticipationGroup['session'],
    filter: string,
): boolean {
    if (filter === 'all') {
        return true;
    }

    return filter === 'current'
        ? isCurrentSession(session)
        : String(session.id) === filter;
}

/** Tournaments without a start date are kept whatever the range. */
function matchesDates(
    startDate: string | null,
    { dateFrom, dateTo }: AchievementFilters,
): boolean {
    const date = startDate ? parseDateValue(startDate) : null;

    if (!date) {
        return true;
    }

    const from = dateFrom ? parseDateValue(dateFrom) : null;
    const to = dateTo ? parseDateValue(dateTo) : null;

    return (!from || date >= from) && (!to || date <= to);
}

function matchesMedal(
    medal: string | undefined,
    filter: AchievementFilters['medal'],
): boolean {
    if (filter === 'all') {
        return true;
    }

    return filter === 'none' ? !medal : medal === filter;
}

function matchesSearch(
    participation: ParticipationEntry,
    promotions: PromotionRow[],
    search: string,
    t: Translate,
): boolean {
    const term = search.trim().toLowerCase();
    const { tournament, event, achievement } = participation;
    const rankChanges = promotions
        .filter((promotion) => promotion.from_rank || promotion.to_rank)
        .map(
            (promotion) =>
                `${promotion.from_rank ?? t('Unknown')} → ${promotion.to_rank ?? t('Unknown')}`,
        );

    return [
        tournament.name,
        event.name,
        tournament.tier_code ?? '',
        event.gender_class ?? '',
        achievement?.medal_type ?? '',
        ...benefitTypes(achievement?.benefits, promotions),
        ...rankChanges,
    ]
        .join(' ')
        .toLowerCase()
        .includes(term);
}

function matchesFilters(
    participation: ParticipationEntry,
    filters: AchievementFilters,
    lookup: PromotionLookup,
    t: Translate,
): boolean {
    const { tournament, event, achievement } = participation;
    const promotions = promotionsFor(participation, lookup);

    if (!matchesDates(tournament.date_from, filters)) {
        return false;
    }

    if (!matchesMedal(achievement?.medal_type, filters.medal)) {
        return false;
    }

    if (filters.tier !== 'all' && tournament.tier_code !== filters.tier) {
        return false;
    }

    if (
        filters.eventClass !== 'all' &&
        event.gender_class !== filters.eventClass
    ) {
        return false;
    }

    if (
        filters.benefit === 'benefit' &&
        benefitTypes(achievement?.benefits, promotions).length === 0
    ) {
        return false;
    }

    if (filters.benefit === 'promotion' && promotions.length === 0) {
        return false;
    }

    return matchesSearch(participation, promotions, filters.search, t);
}

/** Matching results per session, with the current session first. */
export function filterSessionGroups(
    groups: ParticipationGroup[],
    filters: AchievementFilters,
    lookup: PromotionLookup,
    t: Translate,
): ParticipationGroup[] {
    return groups
        .filter((group) => matchesSession(group.session, filters.session))
        .map((group) => ({
            ...group,
            participations: group.participations.filter((participation) =>
                matchesFilters(participation, filters, lookup, t),
            ),
        }))
        .filter((group) => group.participations.length > 0)
        .sort(
            (a, b) =>
                Number(isCurrentSession(b.session)) -
                Number(isCurrentSession(a.session)),
        );
}
