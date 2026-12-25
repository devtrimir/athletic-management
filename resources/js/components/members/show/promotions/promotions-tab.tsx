import { useState } from 'react';
import {
    PromotionsLayout,
    recordsInView,
} from '@/components/shared/promotions/promotions-layout';
import { RecordsTable } from '@/components/shared/promotions/records-table';
import type { PromotionMode } from '@/components/shared/promotions/types';
import { useExpandedRows } from '@/hooks/use-expanded-rows';
import { useTranslation } from '@/hooks/use-translation';
import { resolveRankLabel } from '@/lib/ranks';
import { PromotionDialog } from './promotion-dialog';
import { PromotionRecordRow } from './promotion-record-row';
import type { PromotionsContext } from './types';

export function PromotionsTab(context: PromotionsContext) {
    const { t } = useTranslation();
    const { memberRank, ranks, promotions } = context;
    const [view, setView] = useState<PromotionMode>('promotion');
    const expandedRows = useExpandedRows<number>();
    const records = recordsInView(promotions, view);

    return (
        <PromotionsLayout
            currentRankName={
                resolveRankLabel(memberRank, ranks, '') || t('Unknown')
            }
            view={view}
            onViewChange={setView}
            addButton={<PromotionDialog context={context} mode={view} />}
            isEmpty={records.length === 0}
        >
            <RecordsTable view={view}>
                {records.map((record, index) => (
                    <PromotionRecordRow
                        key={record.id}
                        number={index + 1}
                        view={view}
                        record={record}
                        context={context}
                        isExpanded={expandedRows.isExpanded(record.id)}
                        onToggle={() => expandedRows.toggle(record.id)}
                    />
                ))}
            </RecordsTable>
        </PromotionsLayout>
    );
}
