import type { PromotionMode } from '@/components/shared/promotions/types';
import { eventKey, evidenceKey, isOtherTier } from './evidence';
import type {
    EvidenceOption,
    EvidenceSources,
    TournamentEvidenceGroup,
} from './types';

type Translate = (key: string) => string;

type OptionFilters = {
    mode: PromotionMode;
    sessionId: string;
    /** Evidence already on the record being edited; it stays selectable. */
    linkedEvidenceKeys: Set<string>;
    /** Events used by other records of the same kind. */
    usedKeys: Set<string>;
};

type Benefit = {
    benefit_type: string;
    cash_amount: string | null;
    order_reference: string | null;
};

const BLOCKING_BENEFITS: Record<PromotionMode, string[]> = {
    promotion: ['PROMOTION', 'OUT_OF_TURN_PROMOTION'],
    reward: ['CASH_AWARD'],
};

function summarizeBenefits(benefits: Benefit[], t: Translate): string {
    return benefits
        .map((benefit) =>
            [
                t(benefit.benefit_type),
                benefit.cash_amount && `₹${benefit.cash_amount}`,
                benefit.order_reference,
            ]
                .filter(Boolean)
                .join(' · '),
        )
        .join(' | ');
}

export function sessionOptions(
    { participations, achievements }: EvidenceSources,
    t: Translate,
): { id: string; name: string }[] {
    const names = new Map<string, string>();

    for (const { session } of [...participations, ...achievements]) {
        if (!names.has(String(session.id))) {
            names.set(String(session.id), session.name);
        }
    }

    return [
        { id: 'all', name: t('All sessions') },
        ...Array.from(names, ([id, name]) => ({ id, name })),
    ];
}

/** Events that can support the promotion or reward, one option per event. */
export function buildEvidenceOptions(
    { participations, achievements }: EvidenceSources,
    { mode, sessionId, linkedEvidenceKeys, usedKeys }: OptionFilters,
    t: Translate,
): EvidenceOption[] {
    const options = new Map<string, EvidenceOption>();

    function isInSession(session: { id: number }): boolean {
        return sessionId === 'all' || String(session.id) === sessionId;
    }

    function isEligible(
        linkKey: string,
        tierCode: string | null,
        benefits: Benefit[],
    ): boolean {
        if (linkedEvidenceKeys.has(linkKey)) {
            return true;
        }

        const isAlreadyRewarded = benefits.some((benefit) =>
            BLOCKING_BENEFITS[mode].includes(benefit.benefit_type),
        );

        return !isAlreadyRewarded && !isOtherTier(tierCode);
    }

    for (const { session, participations: items } of participations) {
        for (const { id, tournament, event, achievement, position } of items) {
            const key = eventKey(tournament.id, event.id);
            const benefits = achievement?.benefits ?? [];
            const linkKey = evidenceKey('participation', id);

            if (
                !isInSession(session) ||
                usedKeys.has(key) ||
                options.has(key) ||
                !isEligible(linkKey, tournament.tier_code, benefits)
            ) {
                continue;
            }

            const option: EvidenceOption = {
                ...optionDetails(session, tournament, event),
                evidences: [{ type: 'participation', id }],
                medalType: achievement?.medal_type ?? null,
                position: position ?? achievement?.position ?? null,
                benefitsSummary: summarizeBenefits(benefits, t) || null,
            };

            if (achievement?.id) {
                option.evidences.push({
                    type: 'achievement',
                    id: achievement.id,
                });
            }

            options.set(key, option);
        }
    }

    for (const achievement of achievements) {
        const { id, session, tournament, event, benefits } = achievement;
        const key = eventKey(tournament.id, event.id);
        const linkKey = evidenceKey('achievement', id);

        if (
            !isInSession(session) ||
            usedKeys.has(key) ||
            !isEligible(linkKey, tournament.tier_code, benefits)
        ) {
            continue;
        }

        const existing = options.get(key);

        if (existing) {
            addAchievement(existing, achievement);
            continue;
        }

        options.set(key, {
            ...optionDetails(session, tournament, event),
            evidences: [{ type: 'achievement', id }],
            medalType: achievement.medal_type,
            position: achievement.position,
            benefitsSummary: benefits.length > 0 ? t('Benefit recorded') : null,
        });
    }

    return Array.from(options.values());
}

function optionDetails(
    session: { name: string },
    tournament: EvidenceSources['achievements'][number]['tournament'],
    event: EvidenceSources['achievements'][number]['event'],
) {
    return {
        key: eventKey(tournament.id, event.id),
        tournamentId: tournament.id,
        tournamentName: tournament.name,
        tierCode: tournament.tier_code,
        venue: tournament.venue,
        sessionName: session.name,
        eventName: event.name,
        genderClass: event.gender_class,
        discipline: event.discipline,
        eventType: event.event_type,
    };
}

/** Adds an achievement to the option its participation already created. */
function addAchievement(
    option: EvidenceOption,
    achievement: EvidenceSources['achievements'][number],
): void {
    if (!option.medalType && achievement.medal_type) {
        option.medalType = achievement.medal_type;
        option.position = achievement.position ?? option.position;
    }

    const isListed = option.evidences.some(
        ({ type, id }) => type === 'achievement' && id === achievement.id,
    );

    if (!isListed) {
        option.evidences.push({ type: 'achievement', id: achievement.id });
    }
}

export function groupByTournament(
    options: EvidenceOption[],
): TournamentEvidenceGroup[] {
    const groups = new Map<number, TournamentEvidenceGroup>();

    for (const option of options) {
        const group = groups.get(option.tournamentId);

        if (group) {
            group.events.push(option);
            continue;
        }

        groups.set(option.tournamentId, {
            tournamentId: option.tournamentId,
            tournamentName: option.tournamentName,
            tierCode: option.tierCode,
            venue: option.venue,
            sessionName: option.sessionName,
            events: [option],
        });
    }

    return Array.from(groups.values());
}

/** A match on the tournament keeps all its events; otherwise only matching events stay. */
export function searchTournamentGroups(
    groups: TournamentEvidenceGroup[],
    search: string,
): TournamentEvidenceGroup[] {
    const query = search.trim().toLowerCase();

    if (!query) {
        return groups;
    }

    const matches = (...values: (string | null | undefined)[]): boolean =>
        values.some((value) => value?.toLowerCase().includes(query));

    return groups
        .map((group) => {
            if (matches(group.tournamentName, group.tierCode, group.venue)) {
                return group;
            }

            return {
                ...group,
                events: group.events.filter((event) =>
                    matches(
                        event.eventName,
                        event.medalType,
                        event.discipline,
                        event.genderClass,
                    ),
                ),
            };
        })
        .filter((group) => group.events.length > 0);
}
