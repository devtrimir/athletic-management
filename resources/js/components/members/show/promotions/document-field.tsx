import { Upload } from 'lucide-react';
import InputError from '@/components/input-error';
import { useTranslation } from '@/hooks/use-translation';
import type { PromotionForm } from './use-promotion-form';

const ALLOWED_TYPES = [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/webp',
];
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
        if (!ALLOWED_TYPES.includes(file.type)) {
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
            <label className="relative flex min-w-0 cursor-pointer items-start gap-3 overflow-hidden rounded-lg border border-dashed bg-muted/30 p-3 transition-colors hover:bg-muted/50">
                <span className="mt-0.5 rounded-md bg-background p-2 text-muted-foreground shadow-sm">
                    <Upload className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium break-words">
                        {documentFile?.name ??
                            promotion?.document?.original_name ??
                            t('Upload supporting document')}
                    </span>
                    <span className="mt-1 block text-xs break-words text-muted-foreground">
                        {t(
                            'PDF, JPG, PNG, or WEBP. Stored privately and available only to authorized users.',
                        )}
                    </span>
                </span>
                <input
                    className="sr-only"
                    type="file"
                    accept={ALLOWED_TYPES.join(',')}
                    onChange={changeFile}
                />
            </label>
            <InputError message={documentError ?? undefined} />
        </div>
    );
}
