import { Fragment } from 'react';
import {
    PrintCells,
    PrintTableFrame,
    visibleColumns,
} from '@/components/print/profile/print-table';
import type { PrintColumn } from '@/components/print/profile/print-table';
import { useTranslation } from '@/hooks/use-translation';
import { hasPrintableValue } from '@/lib/print-values';
import { EvidenceTable } from './evidence-table';
import type { PrintPromotion } from './types';

type DetailItem = {
    label: string;
    value: string | null | undefined;
    muted?: boolean;
};

const NUMBER_COLUMN: PrintColumn<PrintPromotion> = {
    label: 'S.No.',
    value: (_row, index) => index + 1,
    // A share of the width; with a fixed width the browser gives this column all that is left over.
    headClassName: 'w-[1%] p-2 align-top whitespace-nowrap',
    cellClassName:
        'p-3 text-center text-xs font-medium text-muted-foreground print:p-2',
};

function DetailStack({ items }: { items: DetailItem[] }) {
    const { t } = useTranslation();

    return (
        <table className="w-full border-collapse overflow-hidden rounded-sm border border-border/70 bg-background text-xs leading-4 print:text-[9px]">
            <tbody>
                {items.map(({ label, value, muted }) => (
                    <tr key={label} className="border-b last:border-b-0">
                        <th className="w-36 border-r bg-muted/30 px-2 py-1.5 text-left align-top font-medium text-muted-foreground print:w-28 print:px-1.5 print:py-1">
                            {t(label)}
                        </th>
                        <td
                            className={`px-2 py-1.5 align-top break-words ${muted ? 'text-muted-foreground' : 'text-foreground'} print:px-1.5 print:py-1`}
                        >
                            {value}
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

/** Notes and evidence below a record, or nothing when it has neither. */
function RecordDetailsRow({
    record,
    items,
    columnCount,
}: {
    record: PrintPromotion;
    items: DetailItem[];
    columnCount: number;
}) {
    const { t } = useTranslation();
    const visibleItems = items.filter((item) => hasPrintableValue(item.value));
    const evidences = record.evidences ?? [];
    const hasEvidence = evidences.length > 0;

    if (visibleItems.length === 0 && !hasEvidence) {
        return null;
    }

    return (
        <tr className="bg-muted/5 print:break-inside-avoid">
            <td
                className="px-3 pt-0 pb-3 print:px-2 print:pb-2"
                colSpan={columnCount}
            >
                {visibleItems.length > 0 && (
                    <DetailStack items={visibleItems} />
                )}
                {hasEvidence && (
                    <div className="mt-2 space-y-1">
                        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase print:text-[9px]">
                            {t('Evidence')}
                        </p>
                        <EvidenceTable evidences={evidences} />
                    </div>
                )}
            </td>
        </tr>
    );
}

/** Promotions or rewards, each followed by its notes and evidence. */
export function PromotionRecordsTable({
    records,
    columns,
    details,
}: {
    records: PrintPromotion[];
    columns: PrintColumn<PrintPromotion>[];
    details: (record: PrintPromotion) => DetailItem[];
}) {
    const shownColumns = [NUMBER_COLUMN, ...visibleColumns(columns, records)];

    return (
        <PrintTableFrame
            columns={shownColumns}
            bodyClassName="divide-y print:text-[10px]"
        >
            {records.map((record, index) => (
                <Fragment key={record.id}>
                    <tr className="align-top odd:bg-muted/10">
                        <PrintCells
                            columns={shownColumns}
                            row={record}
                            index={index}
                        />
                    </tr>
                    <RecordDetailsRow
                        record={record}
                        items={details(record)}
                        columnCount={shownColumns.length}
                    />
                </Fragment>
            ))}
        </PrintTableFrame>
    );
}
