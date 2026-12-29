import { toast } from '@/lib/toast';
import { downloadErrorReport, importFailed } from './helpers';
import type { FinishedEvent } from './types';

/** Announces an import that this dialog is not following, such as another user's. */
export function showImportToast(
    event: FinishedEvent,
    t: (key: string) => string,
): void {
    const total =
        event.counts.created +
        event.counts.updated +
        event.counts.skipped +
        event.counts.failed;
    const errorReportAction = {
        label: t('Download error report'),
        onClick: () => {
            downloadErrorReport(event.import_id);
        },
    };

    if (importFailed(event)) {
        toast.error(
            event.template_error ??
                t('Import failed. Download the error report for details.'),
            event.error_count > 0 ? { action: errorReportAction } : undefined,
        );
    } else if (total === 0) {
        toast.warning(
            t(
                'No data rows found in the uploaded file. Fill the Members sheet (starting at row 2) and re-upload.',
            ),
        );
    } else {
        const message = t(
            'Import finished: :created created, :updated updated, :skipped skipped, :failed failed.',
        )
            .replace(':created', String(event.counts.created))
            .replace(':updated', String(event.counts.updated))
            .replace(':skipped', String(event.counts.skipped))
            .replace(':failed', String(event.counts.failed));

        if (event.counts.failed > 0) {
            toast.warning(message, { action: errorReportAction });
        } else {
            toast.success(message);
        }
    }
}
