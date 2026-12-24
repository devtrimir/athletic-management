import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import { evidenceKey, visibleEvidences } from './evidence';
import { evidenceLabels } from './evidence-labels';
import { EvidenceTypeBadge } from './promotion-badges';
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
        <div className="rounded-md border border-slate-200 bg-slate-50/70 p-2 shadow-sm dark:border-slate-700 dark:bg-slate-900/20">
            <p className="mb-1.5 text-xs font-medium tracking-[0.02em] text-muted-foreground uppercase">
                {t('Evidence list')}
            </p>
            <div className="overflow-x-auto">
                <table className="w-full border-collapse text-xs">
                    <thead>
                        <tr className="border-b text-left">
                            {headings.map(({ label, nowrap }, index) => (
                                <th
                                    key={index}
                                    className={cn(
                                        'px-2 py-1.5 text-[11px] font-medium text-muted-foreground',
                                        nowrap && 'whitespace-nowrap',
                                    )}
                                >
                                    {label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={headings.length}
                                    className="px-2 py-2 text-muted-foreground"
                                >
                                    {t('No evidence linked')}
                                </td>
                            </tr>
                        ) : (
                            rows.map((evidence, index) => (
                                <EvidenceTableRow
                                    key={evidenceKey(
                                        evidence.type,
                                        evidence.evidence_id,
                                    )}
                                    number={index + 1}
                                    evidence={evidence}
                                    sources={sources}
                                />
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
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
        <tr className="border-b last:border-0 hover:bg-slate-100/40 dark:hover:bg-slate-800/40">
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
        </tr>
    );
}

function EvidenceCell({
    nowrap = false,
    children,
}: {
    nowrap?: boolean;
    children: React.ReactNode;
}) {
    return (
        <td
            className={cn(
                'border-r border-slate-100 px-2 py-1.5 dark:border-slate-700',
                nowrap && 'whitespace-nowrap',
            )}
        >
            {children}
        </td>
    );
}
