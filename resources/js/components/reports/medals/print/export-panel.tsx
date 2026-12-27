import { useState } from 'react';
import type { PrintOrientation } from '@/components/print/print-sheet';
import { useTranslation } from '@/hooks/use-translation';
import type { TallyMode } from '../tally/types';
import type { ReportSection } from './types';
import type { ExportFormat, ReportExportState } from './use-report-export';

const STATUSES = {
    pending: { label: 'Waiting', className: 'export-status' },
    processing: { label: 'Processing', className: 'export-status' },
    completed: { label: 'Completed', className: 'export-status-ready' },
    failed: { label: 'Failed', className: 'export-status-failed' },
};

/** Offered instead of printing when the report is too long for the browser. */
export function ExportPanel({
    state: { reportExport, isStarting, error, start },
    rowCount,
    orientation,
    groupBy,
    sections,
    columns,
}: {
    state: ReportExportState;
    rowCount: number;
    orientation: PrintOrientation;
    groupBy: TallyMode;
    sections: ReportSection[];
    columns: string[];
}) {
    const { t } = useTranslation();
    const [format, setFormat] = useState<ExportFormat>('pdf');
    const status = reportExport && STATUSES[reportExport.status];
    const errorMessage = error ? t(error) : reportExport?.error_message;

    return (
        <div className="export-panel">
            <span>
                {t(
                    'This report has too many rows for browser print. Generate it in the background.',
                )}{' '}
                {t('Rows')}: {rowCount}
            </span>
            <label className="print-option">
                <span>{t('Format')}:</span>
                <select
                    className="export-select"
                    value={format}
                    onChange={(event) =>
                        setFormat(event.target.value as ExportFormat)
                    }
                >
                    <option value="pdf">{t('PDF')}</option>
                    <option value="xlsx">{t('Excel')}</option>
                </select>
            </label>
            <button
                type="button"
                className="print-button print-button-accent"
                onClick={() =>
                    start({ format, orientation, groupBy, sections, columns })
                }
                disabled={isStarting}
            >
                {isStarting ? t('Queuing...') : t('Generate Report')}
            </button>
            {status && (
                <span className={status.className}>
                    {t('Status')}: {t(status.label)}
                </span>
            )}
            {reportExport?.download_url && (
                <a
                    className="print-button print-button-secondary"
                    href={reportExport.download_url}
                >
                    {t('Download')}
                </a>
            )}
            {errorMessage && (
                <span className="export-status-failed">{errorMessage}</span>
            )}
        </div>
    );
}
