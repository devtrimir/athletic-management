import { FileText, Plus, Upload } from 'lucide-react';
import InputError from '@/components/input-error';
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
            aside={
                canEdit && (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={form.addRow}
                    >
                        <Plus className="size-4" />
                        {t('Add document')}
                    </Button>
                )
            }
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
                        />
                    ))}
                    <InputError message={form.errors.documents} />
                    <div className="flex justify-end">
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
