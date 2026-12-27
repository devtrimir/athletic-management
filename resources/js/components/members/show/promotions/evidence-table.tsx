import {
    EvidenceCell,
    EvidenceRow,
    EvidenceTableFrame,
} from '@/components/shared/promotions/evidence-table-frame';
import { EvidenceTypeBadge } from '@/components/shared/promotions/promotion-badges';
import { useTranslation } from '@/hooks/use-translation';
import { evidenceKey, visibleEvidences } from './evidence';
import { evidenceLabels } from './evidence-labels';
import type { EvidenceSources, PromotionEvidence } from './types';

/** Full evidence list shown when a promotion or reward row is expanded. */
export function EvidenceTable({
    evidences,
    sources,
}: {
    evidences: PromotionEvidence[];
    sources: EvidenceSources;
}) {
    const { t } = useTranslation();
    const rows = visibleEvidences(evidences, sources);
    const headings = [
        { label: t('No.') },
        { label: t('Type') },
        { label: t('Tournament') },
        { label: t('Venue') },
        { label: t('Date'), nowrap: true },
        { label: t('Tier'), nowrap: true },
        { label: t('Session'), nowrap: true },
        { label: t('Event') },
        { label: t('Event type'), nowrap: true },
        { label: t('Evidence') },
        { label: t('Medal') },
        { label: t('Details') },
    ];

    return (
        <EvidenceTableFrame headings={headings} isEmpty={rows.length === 0}>
            {rows.map((evidence, index) => (
                <EvidenceTableRow
                    key={evidenceKey(evidence.type, evidence.evidence_id)}
                    number={index + 1}
                    evidence={evidence}
                    sources={sources}
                />
            ))}
        </EvidenceTableFrame>
    );
}

function EvidenceTableRow({
    number,
    evidence,
    sources,
}: {
    number: number;
    evidence: PromotionEvidence;
    sources: EvidenceSources;
}) {
    const { t } = useTranslation();
    const labels = evidenceLabels(evidence, sources, t);

    return (
        <EvidenceRow>
            <EvidenceCell>{number}</EvidenceCell>
            <EvidenceCell>
                <EvidenceTypeBadge type={evidence.type} label={labels.type} />
            </EvidenceCell>
            <EvidenceCell>{labels.tournament}</EvidenceCell>
            <EvidenceCell>{labels.venue}</EvidenceCell>
            <EvidenceCell nowrap>{labels.date}</EvidenceCell>
            <EvidenceCell nowrap>{labels.tier}</EvidenceCell>
            <EvidenceCell nowrap>{labels.session}</EvidenceCell>
            <EvidenceCell>{labels.event}</EvidenceCell>
            <EvidenceCell nowrap>{labels.eventType}</EvidenceCell>
            <EvidenceCell>{labels.reference}</EvidenceCell>
            <EvidenceCell>{labels.medal}</EvidenceCell>
            <td className="px-2 py-1.5">{labels.details}</td>
        </EvidenceRow>
    );
}
