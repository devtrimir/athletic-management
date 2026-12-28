import { FileText } from 'lucide-react';
import type { ConfidentialDocument } from '@/components/shared/confidential-document-preview';
import { FILE_RULES } from '@/components/shared/file-upload/file-rules';
import { FileUpload } from '@/components/shared/file-upload/file-upload';
import { FormCard } from '@/components/shared/form-card';
import { StoredDocument } from '@/components/shared/stored-document';
import { useTranslation } from '@/hooks/use-translation';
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
            <FileUpload
                title={t('Upload report PDF')}
                rule={FILE_RULES.report}
                file={file}
                onChange={(chosen) => setField('report_pdf', chosen)}
                progress={progress}
                error={errors.report_pdf}
            />
        </FormCard>
    );
}
