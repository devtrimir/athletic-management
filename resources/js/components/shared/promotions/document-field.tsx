import InputError from '@/components/input-error';
import { ConfidentialDocumentUpload } from '@/components/shared/confidential-document-upload';
import { documentProblem } from '@/components/shared/document-problem';
import { useTranslation } from '@/hooks/use-translation';
import type { PromotionDocument } from './use-save-promotion';

/** Private order or sanction document of a promotion. */
export function DocumentField({
    document,
    savedName,
}: {
    document: PromotionDocument;
    /** Name of the document already on the record. */
    savedName?: string | null;
}) {
    const { t } = useTranslation();

    function changeFile(event: React.ChangeEvent<HTMLInputElement>): void {
        const file = event.target.files?.[0] ?? null;
        const problem = file && documentProblem(file, t);

        document.setError(problem);

        if (problem) {
            // Cleared so that choosing the same file again is still noticed.
            event.target.value = '';

            return;
        }

        document.setFile(file);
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
                    document.file?.name ??
                    savedName ??
                    t('Upload supporting document')
                }
                onChange={changeFile}
            />
            <InputError message={document.error ?? undefined} />
        </div>
    );
}
