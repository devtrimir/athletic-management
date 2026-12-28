import type { ConfidentialDocument } from '@/components/shared/confidential-document-preview';
import { FILE_RULES } from '@/components/shared/file-upload/file-rules';
import { FileUpload } from '@/components/shared/file-upload/file-upload';
import { FormField } from '@/components/shared/form-field';
import { StoredDocument } from '@/components/shared/stored-document';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import type { AssignmentFormState } from './use-assignment-form';

export function PermissionDocumentField({
    form: { data, errors, progress, setField },
    storedDocument,
}: {
    form: AssignmentFormState;
    /** Stays on the assignment unless it is removed or a new file is chosen. */
    storedDocument?: ConfidentialDocument | null;
}) {
    const { t } = useTranslation();
    const file = data.permission_document;
    const isRemoved = data.remove_permission_document;

    return (
        <FormField label={t('Document file')} wide>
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
            <FileUpload
                title={t('Upload permission document')}
                rule={FILE_RULES.document}
                file={file}
                onChange={(chosen) => setField('permission_document', chosen)}
                progress={progress}
                error={errors.permission_document}
            />
        </FormField>
    );
}
