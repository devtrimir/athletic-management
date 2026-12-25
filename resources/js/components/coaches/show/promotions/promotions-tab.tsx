import { Plus } from 'lucide-react';
import { useState } from 'react';
import {
    PromotionsLayout,
    recordsInView,
} from '@/components/shared/promotions/promotions-layout';
import { RecordsTable } from '@/components/shared/promotions/records-table';
import type {
    OrderedRankOption,
    PromotionMode,
} from '@/components/shared/promotions/types';
import { Button } from '@/components/ui/button';
import { useExpandedRows } from '@/hooks/use-expanded-rows';
import { useTranslation } from '@/hooks/use-translation';
import { resolveRankLabel } from '@/lib/ranks';
import { DeletePromotionDialog } from './delete-promotion-dialog';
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
    const [view, setView] = useState<PromotionMode>('promotion');
    const expandedRows = useExpandedRows<number>();
    // The record stays set after closing, so the text does not change while the dialog fades out.
    const [dialog, setDialog] = useState<DialogState>({
        open: false,
        promotion: null,
        mode: 'promotion',
    });
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const records = recordsInView(promotions, view);
    const coachRank = coach.rank_master?.code ?? coach.rank_master?.name;

    function openEdit(promotion: CoachPromotion): void {
        // A record with a cash amount opens as a reward, also from the promotions list.
        const mode = promotion.cash_reward_amount ? 'reward' : view;

        setDialog({ open: true, promotion, mode });
    }

    return (
        <>
            <PromotionsLayout
                currentRankName={resolveRankLabel(coachRank, ranks, '') || '—'}
                view={view}
                onViewChange={setView}
                addButton={
                    <Button
                        size="sm"
                        onClick={() =>
                            setDialog({
                                open: true,
                                promotion: null,
                                mode: view,
                            })
                        }
                    >
                        <Plus className="mr-1.5 size-3.5" />
                        {view === 'promotion'
                            ? t('Add promotion')
                            : t('Add cash reward')}
                    </Button>
                }
                isEmpty={records.length === 0}
            >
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
                            onEdit={() => openEdit(record)}
                            onDelete={() => setDeletingId(record.id)}
                        />
                    ))}
                </RecordsTable>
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
