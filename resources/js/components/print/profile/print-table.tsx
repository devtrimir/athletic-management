import type { ReactNode } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import { hasPrintableValue } from '@/lib/print-values';

export type PrintColumn<Row> = {
    label: string;
    value: (row: Row, index: number) => ReactNode;
    /** Leave the column out when no row has a value for it. */
    hideWhenEmpty?: boolean;
    headClassName?: string;
    cellClassName?: string;
};

export function visibleColumns<Row>(
    columns: PrintColumn<Row>[],
    rows: Row[],
): PrintColumn<Row>[] {
    return columns.filter(
        ({ hideWhenEmpty, value }) =>
            !hideWhenEmpty ||
            rows.some((row, index) => hasPrintableValue(value(row, index))),
    );
}

export function PrintEmptyText({ children }: { children: ReactNode }) {
    return <p className="text-sm text-muted-foreground">{children}</p>;
}

/** Bordered table with a heading row; the caller supplies the body rows. */
export function PrintTableFrame<Row>({
    columns,
    bodyClassName = 'print:text-[10px]',
    children,
}: {
    columns: PrintColumn<Row>[];
    bodyClassName?: string;
    children: ReactNode;
}) {
    const { t } = useTranslation();

    return (
        <div className="overflow-hidden rounded-md border print:rounded-sm">
            <table className="w-full text-xs">
                <thead className="bg-muted/40 text-left text-xs tracking-wide text-muted-foreground uppercase print:text-[9px]">
                    <tr>
                        {columns.map((column) => (
                            <th
                                key={column.label}
                                className={column.headClassName ?? 'p-2'}
                            >
                                {t(column.label)}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className={bodyClassName}>{children}</tbody>
            </table>
        </div>
    );
}

export function PrintCells<Row>({
    columns,
    row,
    index,
}: {
    columns: PrintColumn<Row>[];
    row: Row;
    index: number;
}) {
    return columns.map((column) => (
        <td
            key={column.label}
            className={column.cellClassName ?? 'p-2 print:py-1'}
        >
            {column.value(row, index)}
        </td>
    ));
}

export function PrintTable<Row extends { id: number | string }>({
    columns,
    rows,
    emptyText,
}: {
    columns: PrintColumn<Row>[];
    rows: Row[];
    emptyText: string;
}) {
    if (rows.length === 0) {
        return <PrintEmptyText>{emptyText}</PrintEmptyText>;
    }

    const shownColumns = visibleColumns(columns, rows);

    return (
        <PrintTableFrame columns={shownColumns}>
            {rows.map((row, index) => (
                <tr key={row.id} className="border-t print:align-top">
                    <PrintCells
                        columns={shownColumns}
                        row={row}
                        index={index}
                    />
                </tr>
            ))}
        </PrintTableFrame>
    );
}
