import type { RecordEvent } from '@/components/shared/promotions/records-by-event';
import { formatDate, formatDateRange } from '@/lib/dates';
import { statusLabel } from '../helpers';
import {
    evidenceSelectionKey,
    findEvidenceSource,
    visibleEvidences,
} from './evidence';
import type {
    EvidenceSources,
    PromotionEvidence,
    PromotionRecord,
} from './types';

type Translate = (key: string) => string;
type EvidenceSource = ReturnType<typeof findEvidenceSource>;

function typeLabel(evidence: PromotionEvidence, t: Translate): string {
    switch (evidence.type) {
        case 'participation':
            return t('Participation');
        case 'achievement':
            return t('Achievement');
        default:
            return t('Evidence');
    }
}

function dateLabel(
    evidence: PromotionEvidence,
    source: EvidenceSource,
): string {
    const eventDate = evidence.date_from || evidence.event_date;

    if (eventDate) {
        return formatDate(eventDate);
    }

    if (source?.tournament.date_from) {
        return formatDateRange(
            source.tournament.date_from,
            source.tournament.date_to,
        );
    }

    return '—';
}

export function eventTypeLabel(
    eventType: string | null | undefined,
    t: Translate,
): string {
    switch (eventType) {
        case 'team':
            return t('Team');
        case 'individual':
            return t('Individual');
        default:
            return '—';
    }
}

/** The finishing position when there is one, otherwise the record number. */
function referenceLabel(
    evidence: PromotionEvidence,
    source: EvidenceSource,
): string {
    const position =
        evidence.type === 'participation' &&
        (evidence.position ||
            evidence.achievement?.position ||
            source?.position);

    return `#${position || evidence.evidence_id}`;
}

function benefitsText(evidence: PromotionEvidence, t: Translate): string {
    return (evidence.benefits ?? [])
        .map((benefit) =>
            [
                benefit.benefit_type && t(benefit.benefit_type),
                benefit.cash_amount && `₹${benefit.cash_amount}`,
                benefit.benefit_date && formatDate(benefit.benefit_date),
                benefit.order_reference,
                benefit.remarks,
            ]
                .filter(Boolean)
                .join(' · '),
        )
        .filter(Boolean)
        .join(' | ');
}

function detailsLabel(
    evidence: PromotionEvidence,
    source: EvidenceSource,
    t: Translate,
): string {
    const details = [evidence.remarks, benefitsText(evidence, t)]
        .filter(Boolean)
        .join(' · ');

    if (details) {
        return details;
    }

    if (evidence.type === 'achievement' && evidence.achievement?.remarks) {
        return evidence.achievement.remarks;
    }

    return source?.remarks || '';
}

/**
 * Text for each column of the evidence table. Values recorded on the evidence
 * win; the athlete's own result fills in what is missing.
 */
export function evidenceLabels(
    evidence: PromotionEvidence,
    sources: EvidenceSources,
    t: Translate,
) {
    const source = findEvidenceSource(evidence, sources);
    const tierCode =
        evidence.tournament?.tier_code ?? source?.tournament.tier_code;
    const medalType =
        evidence.medal_type ||
        evidence.achievement?.medal_type ||
        source?.medalType;

    return {
        type: typeLabel(evidence, t),
        tournament:
            evidence.tournament?.name || (source?.tournament.name ?? '—'),
        venue: evidence.venue || (source?.tournament.venue ?? '—'),
        date: dateLabel(evidence, source),
        tier: statusLabel(tierCode, t) || '—',
        session:
            evidence.session?.name || (source?.session.name ?? t('No session')),
        event: evidence.event?.name || (source?.event.name ?? '—'),
        eventType: eventTypeLabel(
            evidence.event?.event_type || source?.event.event_type,
            t,
        ),
        reference: referenceLabel(evidence, source),
        medalType,
        medal: medalType ? t(medalType) : '—',
        details: detailsLabel(evidence, source, t),
    };
}

/** The events a promotion or cash reward was given for. */
export function recordEvents(
    record: PromotionRecord,
    sources: EvidenceSources,
    t: Translate,
): RecordEvent[] {
    return visibleEvidences(record.evidences, sources).map((evidence) => {
        const labels = evidenceLabels(evidence, sources, t);

        return {
            key: evidenceSelectionKey(evidence),
            name: labels.event,
            tournament: labels.tournament,
            medalCounts: labels.medalType ? { [labels.medalType]: 1 } : {},
        };
    });
}
