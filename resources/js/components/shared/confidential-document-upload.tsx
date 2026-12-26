import { Upload } from 'lucide-react';
import type { ChangeEvent } from 'react';
import { useTranslation } from '@/hooks/use-translation';

export const CONFIDENTIAL_DOCUMENT_TYPES = [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/webp',
];

/** Upload box for one private document. The server checks the file again. */
export function ConfidentialDocumentUpload({
    title,
    description,
    note,
    accept = CONFIDENTIAL_DOCUMENT_TYPES.join(','),
    onChange,
}: {
    /** The chosen file's name, or what to upload. */
    title: string;
    /** Which files are allowed, when it differs from the usual text. */
    description?: string;
    note?: string;
    /** File types the browser offers, when they differ from the usual ones. */
    accept?: string;
    onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}) {
    const { t } = useTranslation();

    return (
        <label className="relative flex min-w-0 cursor-pointer items-start gap-3 overflow-hidden rounded-lg border border-dashed bg-muted/30 p-3 transition-colors hover:bg-muted/50">
            <span className="mt-0.5 rounded-md bg-background p-2 text-muted-foreground shadow-sm">
                <Upload className="size-4" />
            </span>
            <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium break-words">
                    {title}
                </span>
                <span className="mt-1 block text-xs break-words text-muted-foreground">
                    {description ??
                        t(
                            'PDF, JPG, PNG, or WEBP. Stored privately and available only to authorized users.',
                        )}
                </span>
                {note && (
                    <span className="mt-1 block text-xs break-words text-muted-foreground">
                        {note}
                    </span>
                )}
            </span>
            <input
                className="sr-only"
                type="file"
                accept={accept}
                onChange={onChange}
            />
        </label>
    );
}
