import { FileText, Upload } from 'lucide-react';
import InputError from '@/components/input-error';
import { DropArea } from '@/components/shared/file-upload/drop-area';
import { FILE_RULES } from '@/components/shared/file-upload/file-rules';
import { UploadProgress } from '@/components/shared/file-upload/upload-progress';
import { FormCard } from '@/components/shared/form-card';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import type { CoachDocument } from './document-viewer';
import { NewDocumentRow } from './new-document-row';
import { SavedDocumentRow } from './saved-document-row';
import { useDocumentsForm } from './use-documents-form';

/** The uploaded documents of a coach, and rows to add new ones. */
export function DocumentsCard({
    coachId,
    documents,
    canEdit,
}: {
    coachId: number;
    documents: CoachDocument[];
    canEdit: boolean;
}) {
    const { t } = useTranslation();
    const form = useDocumentsForm(coachId);

    return (
        <FormCard
            icon={FileText}
            title={t('Documents')}
            description={t(
                'Aadhaar, PAN, certificates and other proofs. PDF or image, up to 17 MB together.',
            )}
            className="space-y-3"
        >
            {documents.map((document) => (
                <SavedDocumentRow
                    key={document.id}
                    coachId={coachId}
                    document={document}
                    canRemove={canEdit}
                />
            ))}
            {canEdit && (
                <DropArea
                    title={t('Choose documents or drop them here')}
                    rule={FILE_RULES.externalCoachDocument}
                    note={t('You can choose several files at once.')}
                    multiple
                    disabled={form.isUploading}
                    onFiles={form.addFiles}
                />
            )}
            {form.rows.length > 0 && (
                <form onSubmit={form.upload} className="space-y-3">
                    {form.rows.map((row, index) => (
                        <NewDocumentRow
                            key={row.key}
                            row={row}
                            typeError={form.errors[`documents.${index}.type`]}
                            fileError={form.errors[`documents.${index}.file`]}
                            onChange={form.changeRow}
                            onRemove={() => form.removeRow(row.key)}
                            isUploading={form.isUploading}
                        />
                    ))}
                    <InputError message={form.errors.documents} />
                    <div className="flex items-center justify-end gap-4">
                        <UploadProgress
                            progress={form.progress}
                            className="min-w-0 flex-1"
                        />
                        <Button type="submit" disabled={form.isUploading}>
                            <Upload className="size-4" />
                            {form.isUploading
                                ? t('Uploading…')
                                : t('Upload documents')}
                        </Button>
                    </div>
                </form>
            )}
            {documents.length === 0 && form.rows.length === 0 && (
                <p className="text-sm text-muted-foreground">
                    {t('No documents uploaded yet.')}
                </p>
            )}
        </FormCard>
    );
}
