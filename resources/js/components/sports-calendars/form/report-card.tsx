import { FileText } from 'lucide-react';
import InputError from '@/components/input-error';
import type { ConfidentialDocument } from '@/components/shared/confidential-document-preview';
import { ConfidentialDocumentUpload } from '@/components/shared/confidential-document-upload';
import { FormCard } from '@/components/shared/form-card';
import { StoredDocument } from '@/components/shared/stored-document';
import { UploadProgress } from '@/components/shared/upload-progress';
import { useTranslation } from '@/hooks/use-translation';
import { fileSizeLabel } from '@/lib/utils';
import type { CalendarFormState } from './use-calendar-form';

export function ReportCard({
    form: { data, errors, progress, setField },
    storedReport,
}: {
    form: CalendarFormState;
    /** Stays on the entry unless a new file is chosen. */
    storedReport: ConfidentialDocument | null;
}) {
    const { t } = useTranslation();
    const file = data.report_pdf;

    return (
        <FormCard
            icon={FileText}
            title={t('Competition report PDF')}
            description={t('PDF files only.')}
            className="space-y-5"
        >
            {storedReport && !file && (
                <StoredDocument
                    document={storedReport}
                    unnamedLabel={t('Current report')}
                />
            )}
            <ConfidentialDocumentUpload
                title={file?.name ?? t('Upload report PDF')}
                description={t('PDF up to 10 MB.')}
                note={fileSizeLabel(file?.size ?? null) ?? undefined}
                accept="application/pdf"
                onChange={(event) =>
                    setField('report_pdf', event.target.files?.[0] ?? null)
                }
            />
            <UploadProgress progress={progress} />
            <InputError message={errors.report_pdf} />
        </FormCard>
    );
}
