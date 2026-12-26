import type { ComponentProps } from 'react';
import { hasPrintableValue } from '@/lib/print-values';
import { DetailStack } from '../../detail-stack';
import { promotionEvidenceTableRows } from '../../helpers';
import { PromotionEvidenceTable } from '../../promotion-evidence-table';
import type { CoachPromotion } from '../../types';

/** Second row of a promotion or reward: its remarks and evidence. Left out when both are empty. */
export function RecordDetailsRow({
    record,
    items,
    colSpan,
    locale,
    t,
    showPlayers,
}: {
    record: CoachPromotion;
    items: ComponentProps<typeof DetailStack>['items'];
    colSpan: number;
    locale: string;
    t: (key: string) => string;
    showPlayers: boolean;
}) {
    const evidenceRows = promotionEvidenceTableRows(record, locale, t);
    const hasEvidence = evidenceRows.length > 0;

    if (!hasEvidence && !items.some((item) => hasPrintableValue(item.value))) {
        return null;
    }

    return (
        <tr className="bg-muted/5 print:break-inside-avoid">
            <td
                className="border px-2 py-2 print:px-1.5 print:pb-1"
                colSpan={colSpan}
            >
                <DetailStack items={items} />
                {hasEvidence && (
                    <div className="mt-2 space-y-1">
                        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase print:text-[9px]">
                            {t('Evidence')}
                        </p>
                        <PromotionEvidenceTable
                            rows={evidenceRows}
                            t={t}
                            locale={locale}
                            showPlayers={showPlayers}
                        />
                    </div>
                )}
            </td>
        </tr>
    );
}
