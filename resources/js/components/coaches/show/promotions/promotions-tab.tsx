import { Plus } from 'lucide-react';
import { useState } from 'react';
import { ByEventTable } from '@/components/shared/promotions/by-event-table';
import {
    PromotionsLayout,
    recordsInView,
} from '@/components/shared/promotions/promotions-layout';
import { RecordsTable } from '@/components/shared/promotions/records-table';
import type {
    OrderedRankOption,
    PromotionMode,
    PromotionView,
} from '@/components/shared/promotions/types';
import { Button } from '@/components/ui/button';
import { useExpandedRows } from '@/hooks/use-expanded-rows';
import { useTranslation } from '@/hooks/use-translation';
import { resolveRankLabel } from '@/lib/ranks';
import { DeletePromotionDialog } from './delete-promotion-dialog';
import { recordEvents } from './evidence-options';
import { CoachPromotionDialog } from './promotion-dialog';
import { CoachPromotionRow } from './promotion-record-row';
import type {
    CoachedSessionOption,
    CoachPromotion,
    PromotionCoach,
} from './types';

type DialogState = {
    open: boolean;
    promotion: CoachPromotion | null;
    mode: PromotionMode;
};

/** Promotions and cash rewards of a coach, with the events that justify them. */
export function CoachPromotionsTab({
    coach,
    ranks,
    promotions,
    evidenceSessions,
}: {
    coach: PromotionCoach;
    ranks: OrderedRankOption[];
    promotions: CoachPromotion[];
    evidenceSessions: CoachedSessionOption[];
}) {
    const { t } = useTranslation();
    const [view, setView] = useState<PromotionView>('medals');
    const expandedRows = useExpandedRows<number>();
    // The record stays set after closing, so the text does not change while the dialog fades out.
    const [dialog, setDialog] = useState<DialogState>({
        open: false,
        promotion: null,
        mode: 'promotion',
    });
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const records = recordsInView(promotions, view);
    const rankName = (rank: string | null | undefined) =>
        resolveRankLabel(rank, ranks, '') || '—';

    function openDialog(
        mode: PromotionMode,
        promotion: CoachPromotion | null = null,
    ): void {
        setDialog({ open: true, promotion, mode });
    }

    return (
        <>
            <PromotionsLayout
                currentRankName={rankName(
                    coach.rank_master?.code ?? coach.rank_master?.name,
                )}
                view={view}
                onViewChange={setView}
                addButtons={
                    <>
                        {view !== 'reward' && (
                            <Button
                                size="sm"
                                onClick={() => openDialog('promotion')}
                            >
                                <Plus className="mr-1.5 size-3.5" />
                                {t('Add promotion')}
                            </Button>
                        )}
                        {view !== 'promotion' && (
                            <Button
                                size="sm"
                                onClick={() => openDialog('reward')}
                            >
                                <Plus className="mr-1.5 size-3.5" />
                                {t('Add cash reward')}
                            </Button>
                        )}
                    </>
                }
                isEmpty={records.length === 0}
            >
                {view === 'medals' ? (
                    <ByEventTable
                        records={records}
                        eventsOf={(record) => recordEvents(record, t)}
                        rankName={rankName}
                        showTeam
                    />
                ) : (
                    <RecordsTable view={view}>
                        {records.map((record, index) => (
                            <CoachPromotionRow
                                key={record.id}
                                number={index + 1}
                                view={view}
                                record={record}
                                ranks={ranks}
                                isExpanded={expandedRows.isExpanded(record.id)}
                                onToggle={() => expandedRows.toggle(record.id)}
                                onEdit={() => openDialog(view, record)}
                                onDelete={() => setDeletingId(record.id)}
                            />
                        ))}
                    </RecordsTable>
                )}
            </PromotionsLayout>

            <CoachPromotionDialog
                coach={coach}
                ranks={ranks}
                evidenceSessions={evidenceSessions}
                promotion={dialog.promotion}
                mode={dialog.mode}
                open={dialog.open}
                onClose={() =>
                    setDialog((current) => ({ ...current, open: false }))
                }
            />
            <DeletePromotionDialog
                coachId={coach.id}
                promotionId={deletingId}
                onClose={() => setDeletingId(null)}
            />
        </>
    );
}
