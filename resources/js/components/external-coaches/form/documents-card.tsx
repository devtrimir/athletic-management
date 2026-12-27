import { FileText, Plus } from 'lucide-react';
import InputError from '@/components/input-error';
import { FormCard } from '@/components/shared/form-card';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { NewDocumentRow } from './new-document-row';
import { SavedDocumentRow } from './saved-document-row';
import type { EditableExternalCoach, NewDocument } from './types';
import type { ExternalCoachFormState } from './use-external-coach-form';

/** Saved documents, which are removed as soon as the user confirms, and new ones, which are sent with the form. */
export function DocumentsCard({
    form: { data, errors, setData, clearErrors },
    coach,
}: {
    form: ExternalCoachFormState;
    coach?: EditableExternalCoach;
}) {
    const { t } = useTranslation();
    const saved = coach?.documents ?? [];
    // The server names the field of a row as "documents.0.type".
    const rowErrors: Record<string, string | undefined> = errors;

    function setDocuments(
        change: (documents: NewDocument[]) => NewDocument[],
    ): void {
        clearErrors('documents');
        setData((current) => ({
            ...current,
            documents: change(current.documents),
        }));
    }

    function addRow(): void {
        setDocuments((rows) => [
            ...rows,
            { key: Date.now(), type: '', file: null },
        ]);
    }

    function changeRow(changed: NewDocument): void {
        setDocuments((rows) =>
            rows.map((row) => (row.key === changed.key ? changed : row)),
        );
    }

    function removeRow(key: number): void {
        setDocuments((rows) => rows.filter((row) => row.key !== key));
    }

    return (
        <FormCard
            icon={FileText}
            title={t('Documents')}
            description={t(
                'Aadhaar, PAN, certificates and other proofs. PDF or image, up to 17 MB together.',
            )}
            aside={
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addRow}
                >
                    <Plus className="size-4" />
                    {t('Add document')}
                </Button>
            }
            className="space-y-3"
        >
            {coach &&
                saved.map((document) => (
                    <SavedDocumentRow
                        key={document.id}
                        coachId={coach.id}
                        document={document}
                    />
                ))}
            {data.documents.map((row, index) => (
                <NewDocumentRow
                    key={row.key}
                    row={row}
                    typeError={rowErrors[`documents.${index}.type`]}
                    fileError={rowErrors[`documents.${index}.file`]}
                    onChange={changeRow}
                    onRemove={() => removeRow(row.key)}
                />
            ))}
            <InputError message={errors.documents} />
            {saved.length === 0 && data.documents.length === 0 && (
                <p className="text-sm text-muted-foreground">
                    {t('No documents added yet.')}
                </p>
            )}
        </FormCard>
    );
}
