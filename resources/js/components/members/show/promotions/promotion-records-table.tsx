import { useTranslation } from '@/hooks/use-translation';
import { PromotionRecordRow } from './promotion-record-row';
import type {
    PromotionMode,
    PromotionRecord,
    PromotionsContext,
} from './types';

/** Lists promotions or cash rewards; the two differ only in their middle columns. */
export function PromotionRecordsTable({
    view,
    records,
    context,
    expandedIds,
    onToggle,
}: {
    view: PromotionMode;
    records: PromotionRecord[];
    context: PromotionsContext;
    expandedIds: number[];
    onToggle: (id: number) => void;
}) {
    const { t } = useTranslation();
    const viewHeadings =
        view === 'promotion'
            ? [
                  t('From rank'),
                  t('To rank'),
                  t('Decision date'),
                  t('Reason / Remarks'),
              ]
            : [t('Reward date'), t('Reward amount'), t('Reference')];
    const headings = [
        t('No.'),
        t('Type'),
        ...viewHeadings,
        t('Evidence'),
        t('Recorded by'),
        t('Actions'),
    ];

    return (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-slate-700">
            <table className="w-full border-collapse text-sm">
                <thead>
                    <tr className="border-b bg-slate-50 text-left dark:bg-slate-900">
                        {headings.map((heading, index) => (
                            <th
                                key={index}
                                className="px-2 py-2 text-xs font-semibold tracking-[0.02em] text-muted-foreground uppercase"
                            >
                                {heading}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {records.map((record, index) => (
                        <PromotionRecordRow
                            key={record.id}
                            number={index + 1}
                            view={view}
                            record={record}
                            context={context}
                            columnCount={headings.length}
                            isExpanded={expandedIds.includes(record.id)}
                            onToggle={() => onToggle(record.id)}
                        />
                    ))}
                </tbody>
            </table>
        </div>
    );
}
