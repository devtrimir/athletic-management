import type { ChangeEvent } from 'react';
import { FormField } from '@/components/members/form/form-field';
import type { ConfidentialDocument } from '@/components/shared/confidential-document-preview';
import { ConfidentialDocumentUpload } from '@/components/shared/confidential-document-upload';
import { documentProblem } from '@/components/shared/document-problem';
import { StoredDocument } from '@/components/shared/stored-document';
import { UploadProgress } from '@/components/shared/upload-progress';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { fileSizeLabel } from '@/lib/utils';
import type { AssignmentFormState } from './use-assignment-form';

export function PermissionDocumentField({
    form: { data, errors, progress, setField, setError },
    storedDocument,
}: {
    form: AssignmentFormState;
    /** Stays on the assignment unless it is removed or a new file is chosen. */
    storedDocument?: ConfidentialDocument | null;
}) {
    const { t } = useTranslation();
    const file = data.permission_document;
    const isRemoved = data.remove_permission_document;

    function chooseFile(event: ChangeEvent<HTMLInputElement>): void {
        const chosen = event.target.files?.[0];
        // The form keeps the file, so the input can be emptied. Otherwise
        // choosing the same file again would not count as a change.
        event.target.value = '';

        if (!chosen) {
            return;
        }

        const problem = documentProblem(chosen, t);

        if (problem) {
            setError('permission_document', problem);

            return;
        }

        setField('permission_document', chosen);
    }

    return (
        <FormField
            label={t('Document file')}
            wide
            error={errors.permission_document}
        >
            {storedDocument && !file && !isRemoved && (
                <StoredDocument
                    document={storedDocument}
                    unnamedLabel={t('Document attached')}
                    onRemove={() =>
                        setField('remove_permission_document', true)
                    }
                />
            )}
            {isRemoved && !file && (
                <div className="flex items-center justify-between gap-2 rounded-lg border bg-muted/30 px-3 py-2 text-sm">
                    {t('The document is removed when you save.')}
                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() =>
                            setField('remove_permission_document', false)
                        }
                    >
                        {t('Undo')}
                    </Button>
                </div>
            )}
            <ConfidentialDocumentUpload
                title={file?.name ?? t('Upload permission document')}
                description={t('PDF, JPG, PNG, or WEBP up to 5 MB.')}
                note={fileSizeLabel(file?.size ?? null) ?? undefined}
                onChange={chooseFile}
            />
            {file && (
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="w-fit"
                    onClick={() => setField('permission_document', null)}
                >
                    {t('Remove chosen file')}
                </Button>
            )}
            <UploadProgress progress={progress} />
        </FormField>
    );
}
