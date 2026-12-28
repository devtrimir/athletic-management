import { Plus } from 'lucide-react';
import { useState } from 'react';
import { DeletePromotionDialog } from '@/components/shared/promotions/delete-promotion-dialog';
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
import { PromotionDialog } from './promotion-dialog';
import { PromotionRow } from './promotion-record-row';
import type {
    CoachedSessionOption,
    CoachPromotion,
    PromotionPerson,
} from './types';

type DialogState = {
    open: boolean;
    promotion: CoachPromotion | null;
    mode: PromotionMode;
};

/** Promotions and cash rewards of a coach or team in-charge, with the events that justify them. */
export function PromotionsTab({
    person,
    ranks,
    promotions,
    evidenceSessions,
}: {
    person: PromotionPerson;
    ranks: OrderedRankOption[];
    promotions: CoachPromotion[];
    /** Left out for a team in-charge, whose records need no evidence. */
    evidenceSessions?: CoachedSessionOption[];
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
    const withEvidence = evidenceSessions !== undefined;

    function openEdit(promotion: CoachPromotion): void {
        setDialog({ open: true, promotion, mode: view });
    }

    return (
        <>
            <PromotionsLayout
                currentRankName={
                    resolveRankLabel(person.rank, ranks, '') || '—'
                }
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
                withEvidence={withEvidence}
                isEmpty={records.length === 0}
            >
                <RecordsTable view={view} withEvidence={withEvidence}>
                    {records.map((record, index) => (
                        <PromotionRow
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

            <PromotionDialog
                person={person}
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
                url={
                    deletingId === null ? null : person.urls.destroy(deletingId)
                }
                onClose={() => setDeletingId(null)}
            />
        </>
    );
}
