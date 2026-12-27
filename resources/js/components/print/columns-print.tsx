import { useState } from 'react';
import type { ReactNode } from 'react';
import { PrintSheet } from '@/components/print/print-sheet';
import type { PrintOrientation } from '@/components/print/print-sheet';
import { useTranslation } from '@/hooks/use-translation';

export type PrintColumn<T> = {
    key: string;
    label: string;
    cell: (row: T, t: (key: string) => string) => ReactNode;
    /** Hidden by default (can be ticked in the toolbar). */
    optional?: boolean;
    /** Relative width share among visible columns (default 1). */
    weight?: number;
    /** Allow breaking anywhere (emails, codes) instead of at word boundaries. */
    breakAny?: boolean;
};

/** Share of the table given to the S.No. column. */
const SNO_WEIGHT = 0.7;

/**
 * Standard print page for a listing: toggleable columns, orientation, S.No.
 * and an A4 table inside the shared PrintSheet.
 */
export function ColumnsPrint<T extends { id: number | string }>({
    title,
    printedAt,
    info = [],
    rows,
    totals,
    sectionOf,
    spanOf,
    columns,
    emptyText,
    defaultOrientation = 'landscape',
}: {
    title: string;
    printedAt: string;
    info?: (string | null)[];
    rows: T[];
    /** Printed below the rows, without a number. */
    totals?: T | null;
    /** Heading of the rows that belong together; each one starts a new page. */
    sectionOf?: (row: T) => string | null;
    /** How many rows the cell covers. It is 0 when a cell above covers this row. */
    spanOf?: (row: T, columnKey: string) => number | undefined;
    columns: PrintColumn<T>[];
    emptyText: string;
    defaultOrientation?: PrintOrientation;
}) {
    const { t } = useTranslation();
    const [orientation, setOrientation] =
        useState<PrintOrientation>(defaultOrientation);
    const [visible, setVisible] = useState<string[]>(
        columns.filter((column) => !column.optional).map((c) => c.key),
    );
    const shown = columns.filter((column) => visible.includes(column.key));
    const sections = splitIntoSections(rows, sectionOf);

    function toggle(key: string) {
        setVisible((current) =>
            current.includes(key)
                ? current.length > 1
                    ? current.filter((item) => item !== key)
                    : current
                : [...current, key],
        );
    }

    return (
        <PrintSheet
            title={title}
            printedAt={printedAt}
            info={[
                `${t('Total')}: ${rows.length}`,
                ...info.filter((line): line is string => line !== null),
            ]}
            orientation={orientation}
            onOrientationChange={setOrientation}
            controls={
                <div className="print-control-card">
                    <span className="print-label">{t('Columns')}:</span>
                    {columns.map((column) => (
                        <label key={column.key} className="print-option">
                            <input
                                type="checkbox"
                                checked={visible.includes(column.key)}
                                onChange={() => toggle(column.key)}
                            />
                            <span>{t(column.label)}</span>
                        </label>
                    ))}
                </div>
            }
        >
            {rows.length === 0 ? (
                <div className="print-empty">{emptyText}</div>
            ) : (
                sections.map((section, index) => (
                    <section
                        key={section.rows[0].id}
                        className={index > 0 ? 'print-new-page' : ''}
                    >
                        {section.heading && (
                            <h2 className="print-section-title">
                                {section.heading}
                            </h2>
                        )}
                        <PrintTable
                            rows={section.rows}
                            columns={shown}
                            spanOf={spanOf}
                            totals={
                                index === sections.length - 1 ? totals : null
                            }
                        />
                    </section>
                ))
            )}
        </PrintSheet>
    );
}

function PrintTable<T extends { id: number | string }>({
    rows,
    columns,
    spanOf,
    totals,
}: {
    rows: T[];
    columns: PrintColumn<T>[];
    spanOf?: (row: T, columnKey: string) => number | undefined;
    totals?: T | null;
}) {
    const { t } = useTranslation();
    const totalWeight =
        SNO_WEIGHT + columns.reduce((sum, c) => sum + (c.weight ?? 1), 0);
    const widthOf = (weight: number) =>
        `${((weight / totalWeight) * 100).toFixed(2)}%`;
    const classOf = (column: PrintColumn<T>) =>
        column.breakAny ? 'is-any' : '';

    return (
        <table>
            <colgroup>
                <col style={{ width: widthOf(SNO_WEIGHT) }} />
                {columns.map((column) => (
                    <col
                        key={column.key}
                        style={{ width: widthOf(column.weight ?? 1) }}
                    />
                ))}
            </colgroup>
            <thead>
                <tr>
                    <th>{t('S.No.')}</th>
                    {columns.map((column) => (
                        <th key={column.key} className={classOf(column)}>
                            {t(column.label)}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {rows.map((row, index) => (
                    <tr key={row.id}>
                        <td>{index + 1}</td>
                        {columns.map((column) =>
                            spanOf?.(row, column.key) === 0 ? null : (
                                <td
                                    key={column.key}
                                    className={classOf(column)}
                                    rowSpan={spanOf?.(row, column.key)}
                                >
                                    {column.cell(row, t)}
                                </td>
                            ),
                        )}
                    </tr>
                ))}
                {totals && (
                    <tr style={{ fontWeight: 700 }}>
                        <td />
                        {columns.map((column) => (
                            <td key={column.key}>{column.cell(totals, t)}</td>
                        ))}
                    </tr>
                )}
            </tbody>
        </table>
    );
}

/** Rows with the same heading, in their order; one section without `sectionOf`. */
function splitIntoSections<T>(
    rows: T[],
    sectionOf: ((row: T) => string | null) | undefined,
): { heading: string | null; rows: T[] }[] {
    const sections: { heading: string | null; rows: T[] }[] = [];

    for (const row of rows) {
        const heading = sectionOf?.(row) ?? null;
        const last = sections.at(-1);

        if (last && last.heading === heading) {
            last.rows.push(row);
        } else {
            sections.push({ heading, rows: [row] });
        }
    }

    return sections;
}
