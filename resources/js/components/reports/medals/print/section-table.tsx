import { Fragment } from 'react';
import type {
    ReportColumn,
    ReportRow,
    ReportTableData,
} from '@/components/reports/show/types';
import { useTranslation } from '@/hooks/use-translation';

/** The tally or the details on paper. Neighbouring rows with the same value share its cell. */
export function SectionTable({
    table: { columns: allColumns, rows, totals },
    visibleKeys,
}: {
    table: ReportTableData;
    visibleKeys: string[];
}) {
    const { t } = useTranslation();
    const columns = allColumns.filter(({ key }) => visibleKeys.includes(key));

    return (
        <table>
            <thead>
                <tr>
                    <th>{t('S. No.')}</th>
                    {columns.map(({ key, label }) => (
                        <th key={key} className={`col-${key}`}>
                            {label}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {rows.map((row, index) => (
                    <Fragment key={row.id}>
                        {row.section !== null &&
                            row.section !== rows[index - 1]?.section && (
                                <tr className="tier-row">
                                    <td colSpan={columns.length + 1}>
                                        {row.section}
                                    </td>
                                </tr>
                            )}
                        <SectionTableRow row={row} columns={columns} />
                    </Fragment>
                ))}
                {rows.length === 0 && (
                    <tr>
                        <td colSpan={columns.length + 1}>{t('No data')}</td>
                    </tr>
                )}
                {totals && (
                    <tr className="strong">
                        <td />
                        {columns.map(({ key }) => (
                            <td key={key}>{totals[key]}</td>
                        ))}
                    </tr>
                )}
            </tbody>
        </table>
    );
}

function SectionTableRow({
    row,
    columns,
}: {
    row: ReportRow;
    columns: ReportColumn[];
}) {
    const rowSpanOf = (key: string) => row.spans[key] ?? 1;

    return (
        <tr>
            {rowSpanOf('sno') > 0 && (
                <td rowSpan={rowSpanOf('sno')}>{row.number}</td>
            )}
            {columns
                .filter(({ key }) => rowSpanOf(key) > 0)
                .map(({ key, type }) => (
                    <td key={key} rowSpan={rowSpanOf(key)}>
                        {type === 'medal' && row.medal ? (
                            <span
                                className={`medal-chip medal-chip-${row.medal.toLowerCase()}`}
                            >
                                {row.cells[key]}
                            </span>
                        ) : (
                            (row.cells[key] ?? '-')
                        )}
                    </td>
                ))}
        </tr>
    );
}
