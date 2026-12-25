import { useState } from 'react';
import type { PrintOrientation } from '@/components/print/print-sheet';
import { useTranslation } from '@/hooks/use-translation';
import type { TallyMode } from '../tally/types';
import type { ReportSection } from './types';
import type { ExportFormat, ReportExportState } from './use-report-export';

const STATUS_CLASSES = {
    pending: 'export-status',
    processing: 'export-status',
    completed: 'export-status-ready',
    failed: 'export-status-failed',
};

/** Offered instead of printing when the report is too long for the browser. */
export function ExportPanel({
    state: { reportExport, isStarting, error, start },
    rowCount,
    orientation,
    groupBy,
    sections,
}: {
    state: ReportExportState;
    rowCount: number;
    orientation: PrintOrientation;
    groupBy: TallyMode;
    sections: ReportSection[];
}) {
    const { t } = useTranslation();
    const [format, setFormat] = useState<ExportFormat>('pdf');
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
                    start({ format, orientation, groupBy, sections })
                }
                disabled={isStarting}
            >
                {isStarting ? t('Queuing...') : t('Generate Report')}
            </button>
            {reportExport && (
                <span className={STATUS_CLASSES[reportExport.status]}>
                    {t('Status')}: {t(reportExport.status)}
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
