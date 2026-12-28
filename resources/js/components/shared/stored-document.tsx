import { Download } from 'lucide-react';
import { ConfidentialDocumentPreview } from '@/components/shared/confidential-document-preview';
import type { ConfidentialDocument } from '@/components/shared/confidential-document-preview';
import { FileTypeBadge } from '@/components/shared/file-upload/file-type-badge';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { fileSizeLabel } from '@/lib/utils';

/** The private document already on the record, to view or download. */
export function StoredDocument({
    document,
    unnamedLabel,
    onRemove,
}: {
    document: ConfidentialDocument;
    /** Shown when the name of the file is not known. */
    unnamedLabel: string;
    /** Shows a remove button when given. */
    onRemove?: () => void;
}) {
    const { t } = useTranslation();
    const size = fileSizeLabel(document.size_bytes);

    return (
        <div className="flex items-center gap-3 rounded-lg border bg-muted/30 px-3 py-2">
            <FileTypeBadge
                fileName={document.original_name ?? ''}
                className="size-10"
            />
            <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground">
                    {document.original_name ?? unnamedLabel}
                </p>
                {size && (
                    <p className="text-xs text-muted-foreground">{size}</p>
                )}
            </div>
            <div className="flex shrink-0 gap-2">
                <ConfidentialDocumentPreview
                    document={document}
                    sizeLabel={size}
                    triggerLabel={t('View')}
                />
                <Button asChild size="sm" variant="outline">
                    <a href={document.download_url} className="gap-1.5">
                        <Download className="size-3.5" />
                        {t('Download')}
                    </a>
                </Button>
                {onRemove && (
                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={onRemove}
                    >
                        {t('Remove')}
                    </Button>
                )}
            </div>
        </div>
    );
}
