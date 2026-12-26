import type { PromotionMode } from '@/components/shared/promotions/types';
import type {
    EvidenceRef,
    EvidenceSources,
    PromotionEvidence,
    PromotionRecord,
} from './types';

export function evidenceKey(type: string, id: number): string {
    return `${type}:${id}`;
}

export function eventKey(tournamentId: number, eventId: number): string {
    return `event:${tournamentId}:${eventId}`;
}

/** Participation and achievement evidence of one event share a key, so the event counts once. */
export function evidenceSelectionKey(
    evidence: Pick<PromotionEvidence, 'type' | 'evidence_id'> & {
        tournament?: { id: number } | null;
        event?: { id: number } | null;
    },
): string {
    if (evidence.tournament?.id && evidence.event?.id) {
        return eventKey(evidence.tournament.id, evidence.event.id);
    }

    return evidenceKey(evidence.type, evidence.evidence_id);
}

/** Finds the athlete's own result behind an evidence row, for details the row does not carry. */
export function findEvidenceSource(
    evidence: PromotionEvidence,
    { participations, achievements }: EvidenceSources,
) {
    if (evidence.type === 'participation') {
        for (const { session, participations: items } of participations) {
            const item = items.find(({ id }) => id === evidence.evidence_id);

            if (item) {
                return {
                    session,
                    tournament: item.tournament,
                    event: item.event,
                    medalType: item.achievement?.medal_type ?? null,
                    position: item.position,
                    remarks: item.achievement?.remarks || item.remarks,
                };
            }
        }
    }

    if (evidence.type === 'achievement') {
        const item = achievements.find(({ id }) => id === evidence.evidence_id);

        if (item) {
            return {
                session: item.session,
                tournament: item.tournament,
                event: item.event,
                medalType: item.medal_type,
                position: item.position,
                remarks: item.remarks,
            };
        }
    }

    return null;
}

/** Events of the OTHER tier do not count towards promotions or rewards. */
export function isOtherTier(tierCode?: string | null): boolean {
    return tierCode?.trim().toUpperCase() === 'OTHER';
}

/** Evidence to show for a record: one row per event, without OTHER tier events. */
export function visibleEvidences(
    evidences: PromotionEvidence[],
    sources: EvidenceSources,
): PromotionEvidence[] {
    const visible = new Map<string, PromotionEvidence>();

    for (const evidence of evidences) {
        const tierCode =
            evidence.tournament?.tier_code ||
            findEvidenceSource(evidence, sources)?.tournament.tier_code;
        const key = evidenceSelectionKey(evidence);

        if (!isOtherTier(tierCode) && !visible.has(key)) {
            visible.set(key, evidence);
        }
    }

    return Array.from(visible.values());
}

export function evidenceRefsByKey(
    evidences: PromotionEvidence[],
): Map<string, EvidenceRef[]> {
    const refsByKey = new Map<string, EvidenceRef[]>();

    for (const evidence of evidences) {
        const key = evidenceSelectionKey(evidence);
        const refs = refsByKey.get(key) ?? [];

        refs.push({ type: evidence.type, id: evidence.evidence_id });
        refsByKey.set(key, refs);
    }

    return refsByKey;
}

/** Session of the first evidence that has one, or an empty string. */
export function evidenceSessionId(
    evidences: PromotionEvidence[],
    sources: EvidenceSources,
): string {
    for (const evidence of evidences) {
        const session = evidence.session?.id
            ? evidence.session
            : findEvidenceSource(evidence, sources)?.session;

        if (session) {
            return String(session.id);
        }
    }

    return '';
}

function hasPromotionDetails(record: PromotionRecord): boolean {
    const hasRankChange = Boolean(
        record.from_rank &&
        record.to_rank &&
        record.from_rank !== record.to_rank,
    );

    return (
        Boolean(record.promotion_date) ||
        hasRankChange ||
        Boolean(record.reason?.trim())
    );
}

/** Events already used by another record of the same kind, which cannot be used again. */
export function usedEventKeys(
    records: PromotionRecord[],
    sources: EvidenceSources,
    mode: PromotionMode,
    editedRecordId?: number,
): Set<string> {
    const keys = new Set<string>();

    for (const record of records) {
        const isSameKind =
            mode === 'reward'
                ? Boolean(record.cash_reward_amount)
                : hasPromotionDetails(record);

        if (record.id === editedRecordId || !isSameKind) {
            continue;
        }

        for (const evidence of record.evidences) {
            const { tournament, event } =
                evidence.tournament?.id && evidence.event?.id
                    ? evidence
                    : (findEvidenceSource(evidence, sources) ?? {});

            if (tournament && event) {
                keys.add(eventKey(tournament.id, event.id));
            }
        }
    }

    return keys;
}
