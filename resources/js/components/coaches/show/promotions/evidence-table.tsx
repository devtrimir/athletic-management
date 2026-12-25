import {
    EvidenceCell,
    EvidenceRow,
    EvidenceTableFrame,
} from '@/components/shared/promotions/evidence-table-frame';
import { EvidenceTypeBadge } from '@/components/shared/promotions/promotion-badges';
import { useTranslation } from '@/hooks/use-translation';
import { medalEmoji } from '@/lib/medals';
import { wonMedals } from './evidence-options';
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

function MedalCounts({
    medalCounts,
}: {
    medalCounts: Record<string, number> | undefined;
}) {
    const { t } = useTranslation();
    const medals = wonMedals(medalCounts);

    if (medals.length === 0) {
        return '—';
    }

    return (
        <span className="flex flex-wrap items-center gap-1.5">
            {medals.map(([type, count]) => (
                <span key={type} className="flex items-center gap-1">
                    <span>{medalEmoji(type)}</span>
                    <span>
                        {t(type)}
                        {count > 1 ? ` ×${count}` : ''}
                    </span>
                </span>
            ))}
        </span>
    );
}
