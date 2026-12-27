import {
    EvidenceCell,
    EvidenceRow,
    EvidenceTableFrame,
} from '@/components/shared/promotions/evidence-table-frame';
import { MedalCounts } from '@/components/shared/promotions/medal-counts';
import { EvidenceTypeBadge } from '@/components/shared/promotions/promotion-badges';
import { useTranslation } from '@/hooks/use-translation';
import type { CoachPromotionEvidence } from './types';

export function CoachEvidenceTable({
    evidences,
}: {
    evidences: CoachPromotionEvidence[];
}) {
    const { t } = useTranslation();
    const headings = [
        t('No.'),
        t('Type'),
        t('Session'),
        t('Tournament'),
        t('Event'),
        t('Event type'),
        t('Tier'),
        t('Team'),
        t('Medal'),
        t('Details'),
    ].map((label) => ({ label }));

    return (
        <EvidenceTableFrame
            headings={headings}
            isEmpty={evidences.length === 0}
        >
            {evidences.map((evidence, index) => (
                <CoachEvidenceRow
                    key={evidence.id}
                    number={index + 1}
                    evidence={evidence}
                />
            ))}
        </EvidenceTableFrame>
    );
}

function CoachEvidenceRow({
    number,
    evidence,
}: {
    number: number;
    evidence: CoachPromotionEvidence;
}) {
    const { t } = useTranslation();
    const { session, tournament, event, team } = evidence;
    const details = [
        event?.gender_class,
        event?.discipline,
        event?.weight_category,
        tournament?.venue,
    ].filter(Boolean);

    return (
        <EvidenceRow>
            <EvidenceCell>{number}</EvidenceCell>
            <EvidenceCell>
                <EvidenceTypeBadge
                    type="achievement"
                    label={t('Coached Event')}
                />
            </EvidenceCell>
            <EvidenceCell>{session?.name ?? '—'}</EvidenceCell>
            <EvidenceCell>{tournament?.name ?? '—'}</EvidenceCell>
            <EvidenceCell>{event?.name ?? t('All Events')}</EvidenceCell>
            <EvidenceCell>{eventTypeLabel(evidence, t)}</EvidenceCell>
            <EvidenceCell>
                {tournament?.tier_code ?? tournament?.tier?.code ?? '—'}
            </EvidenceCell>
            <EvidenceCell>{team?.name ?? '—'}</EvidenceCell>
            <EvidenceCell>
                <MedalCounts medalCounts={evidence.medal_counts} />
            </EvidenceCell>
            <td className="px-2 py-1.5">{details.join(' · ') || '—'}</td>
        </EvidenceRow>
    );
}

function eventTypeLabel(
    { event, team }: CoachPromotionEvidence,
    t: (key: string) => string,
): string {
    if (event?.event_type === 'individual') {
        return t('Individual');
    }

    // Evidence without a known event type is for the whole team.
    return event?.event_type === 'team' || team ? t('Team') : '—';
}
