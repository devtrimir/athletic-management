import {
    FILE_RULES,
    PRIVATE_FILE_NOTE,
} from '@/components/shared/file-upload/file-rules';
import { FileUpload } from '@/components/shared/file-upload/file-upload';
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

    function changeFile(file: File | null): void {
        document.setError(null);
        document.setFile(file);
    }

    return (
        <div className="space-y-2 rounded-lg border bg-card p-4 shadow-2xs">
            <div className="flex items-center justify-between border-b pb-2.5">
                <span className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                    {t('Supporting document')}
                </span>
            </div>
            <FileUpload
                title={t('Upload supporting document')}
                rule={FILE_RULES.document}
                note={t(PRIVATE_FILE_NOTE)}
                savedName={savedName}
                file={document.file}
                onChange={changeFile}
                progress={document.progress}
                error={document.error ?? undefined}
            />
        </div>
    );
}
