import { FileText, Upload } from 'lucide-react';
import InputError from '@/components/input-error';
import { DropArea } from '@/components/shared/file-upload/drop-area';
import { FILE_RULES } from '@/components/shared/file-upload/file-rules';
import { UploadProgress } from '@/components/shared/file-upload/upload-progress';
import { FormCard } from '@/components/shared/form-card';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import type { CoachDocument } from './document-viewer';
import { NewDocumentCard } from './new-document-card';
import { SavedDocumentCard } from './saved-document-card';
import { useDocumentsForm } from './use-documents-form';

/** Grid with a box to upload, the documents of a coach, and the newly chosen files. */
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
        >
            <form onSubmit={form.upload} className="space-y-4">
                <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,13rem),1fr))] gap-4">
                    {canEdit && (
                        <li>
                            <DropArea
                                title={t('Choose documents or drop them here')}
                                rule={FILE_RULES.externalCoachDocument}
                                note={t(
                                    'You can choose several files. Then set the type of each one.',
                                )}
                                variant="area"
                                multiple
                                disabled={form.isUploading}
                                className="h-full"
                                onFiles={form.addFiles}
                            />
                        </li>
                    )}
                    {documents.map((document) => (
                        <SavedDocumentCard
                            key={document.id}
                            coachId={coachId}
                            document={document}
                            canRemove={canEdit}
                        />
                    ))}
                    {form.documents.map((document, index) => (
                        <NewDocumentCard
                            key={`new-${document.key}`}
                            document={document}
                            typeError={form.errors[`documents.${index}.type`]}
                            fileError={form.errors[`documents.${index}.file`]}
                            isUploading={form.isUploading}
                            onChange={form.changeDocument}
                            onRemove={() => form.removeDocument(document.key)}
                        />
                    ))}
                </ul>
                <InputError message={form.errors.documents} />
                {form.documents.length > 0 && (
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
                )}
            </form>
            {documents.length === 0 && !canEdit && (
                <p className="text-sm text-muted-foreground">
                    {t('No documents uploaded yet.')}
                </p>
            )}
        </FormCard>
    );
}
