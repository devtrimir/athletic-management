import { useState } from 'react';
import { ByEventTable } from '@/components/shared/promotions/by-event-table';
import {
    PromotionsLayout,
    recordsInView,
} from '@/components/shared/promotions/promotions-layout';
import { RecordsTable } from '@/components/shared/promotions/records-table';
import type { PromotionView } from '@/components/shared/promotions/types';
import { useExpandedRows } from '@/hooks/use-expanded-rows';
import { useTranslation } from '@/hooks/use-translation';
import { resolveRankLabel } from '@/lib/ranks';
import { recordEvents } from './evidence-labels';
import { PromotionDialog } from './promotion-dialog';
import { PromotionRecordRow } from './promotion-record-row';
import type { PromotionsContext } from './types';

export function PromotionsTab(context: PromotionsContext) {
    const { t } = useTranslation();
    const { memberRank, ranks, promotions, sources } = context;
    const [view, setView] = useState<PromotionView>('medals');
    const expandedRows = useExpandedRows<number>();
    const records = recordsInView(promotions, view);
    const rankName = (rank: string | null) =>
        resolveRankLabel(rank, ranks, '') || t('Unknown');

    return (
        <PromotionsLayout
            currentRankName={rankName(memberRank)}
            view={view}
            onViewChange={setView}
            addButtons={
                <>
                    {view !== 'reward' && (
                        <PromotionDialog context={context} mode="promotion" />
                    )}
                    {view !== 'promotion' && (
                        <PromotionDialog context={context} mode="reward" />
                    )}
                </>
            }
            isEmpty={records.length === 0}
        >
            {view === 'medals' ? (
                <ByEventTable
                    records={records}
                    eventsOf={(record) => recordEvents(record, sources, t)}
                    rankName={rankName}
                />
            ) : (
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
            )}
        </PromotionsLayout>
    );
}
