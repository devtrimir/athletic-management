import type { CSSProperties } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import type { MembersPrintProps } from './types';

/** With more columns than this, the text gets smaller. */
const MAX_NORMAL_COLUMNS = 10;

/** Up to 19 columns share the page, so long words must break to fit. */
const HEADING_STYLE: CSSProperties = {
    overflowWrap: 'anywhere',
    wordBreak: 'normal',
};

/** The columns were chosen in the list; their widths follow the content. */
export function PrintedMembersTable({
    columns,
    headings,
    rows,
}: Pick<MembersPrintProps, 'columns' | 'headings' | 'rows'>) {
    const { t } = useTranslation();
    const fontSize = columns.length > MAX_NORMAL_COLUMNS ? 9.5 : 11;

    if (rows.length === 0) {
        return <div className="print-empty">{t('No data')}</div>;
    }

    return (
        <table style={{ tableLayout: 'auto', fontSize }}>
            <thead>
                <tr>
                    <th>{t('S. No.')}</th>
                    {headings.map((heading) => (
                        <th key={heading} style={HEADING_STYLE}>
                            {t(heading)}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {rows.map((row, index) => (
                    <tr key={index}>
                        <td>{index + 1}</td>
                        {columns.map((column) => (
                            <td key={column} className="is-any">
                                {row[column] ?? ''}
                            </td>
                        ))}
                    </tr>
                ))}
            </tbody>
        </table>
    );
}
