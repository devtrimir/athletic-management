import { FormField } from '@/components/members/form/form-field';
import type { ConfidentialDocument } from '@/components/shared/confidential-document-preview';
import { ConfidentialDocumentUpload } from '@/components/shared/confidential-document-upload';
import { StoredDocument } from '@/components/shared/stored-document';
import { UploadProgress } from '@/components/shared/upload-progress';
import { useTranslation } from '@/hooks/use-translation';
import { fileSizeLabel } from '@/lib/utils';
import type { AssignmentFormState } from './use-assignment-form';

export function PermissionDocumentField({
    form: { data, errors, progress, setField },
    storedDocument,
}: {
    form: AssignmentFormState;
    /** Stays on the assignment unless a new file is chosen. */
    storedDocument?: ConfidentialDocument | null;
}) {
    const { t } = useTranslation();
    const file = data.permission_document;

    return (
        <FormField
            label={t('Document file')}
            wide
            error={errors.permission_document}
        >
            {storedDocument && !file && (
                <StoredDocument
                    document={storedDocument}
                    unnamedLabel={t('Document attached')}
                />
            )}
            <ConfidentialDocumentUpload
                title={
                    file?.name ??
                    storedDocument?.original_name ??
                    t('Upload permission document')
                }
                description={t('PDF, JPG, PNG, or WEBP up to 5 MB.')}
                note={fileSizeLabel(file?.size ?? null) ?? undefined}
                onChange={(event) =>
                    setField(
                        'permission_document',
                        event.target.files?.[0] ?? null,
                    )
                }
            />
            <UploadProgress progress={progress} />
        </FormField>
    );
}
