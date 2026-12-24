import InputError from '@/components/input-error';
import {
    CONFIDENTIAL_DOCUMENT_TYPES,
    ConfidentialDocumentUpload,
} from '@/components/shared/confidential-document-upload';
import { useTranslation } from '@/hooks/use-translation';
import type { PromotionForm } from './use-promotion-form';

const MAX_BYTES = 5 * 1024 * 1024;

export function DocumentField({
    promotionForm,
}: {
    promotionForm: PromotionForm;
}) {
    const { t } = useTranslation();
    const {
        promotion,
        documentFile,
        setDocumentFile,
        documentError,
        setDocumentError,
    } = promotionForm;

    function fileProblem(file: File): string | null {
        if (!CONFIDENTIAL_DOCUMENT_TYPES.includes(file.type)) {
            return t('Only PDF, JPG, PNG, or WEBP files are allowed.');
        }

        if (file.size > MAX_BYTES) {
            return t('The document must not be larger than 5 MB.');
        }

        return null;
    }

    function changeFile(event: React.ChangeEvent<HTMLInputElement>): void {
        const file = event.target.files?.[0] ?? null;
        const problem = file && fileProblem(file);

        setDocumentError(problem);

        if (problem) {
            // Cleared so that choosing the same file again is still noticed.
            event.target.value = '';

            return;
        }

        setDocumentFile(file);
    }

    return (
        <div className="space-y-2 rounded-lg border bg-card p-4 shadow-2xs">
            <div className="flex items-center justify-between border-b pb-2.5">
                <span className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                    {t('Supporting document')}
                </span>
            </div>
            <ConfidentialDocumentUpload
                title={
                    documentFile?.name ??
                    promotion?.document?.original_name ??
                    t('Upload supporting document')
                }
                onChange={changeFile}
            />
            <InputError message={documentError ?? undefined} />
        </div>
    );
}
