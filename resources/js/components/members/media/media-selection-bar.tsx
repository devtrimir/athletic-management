import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useTranslation } from '@/hooks/use-translation';

/** The server's limit for one ZIP: DownloadMediaRequest::MAX_FILES. */
const MAX_ZIP_FILES = 100;

export function MediaSelectionBar({
    downloadUrl,
    fileIds,
    selectedIds,
    onSelect,
}: {
    downloadUrl: (ids: number[]) => string;
    fileIds: number[];
    selectedIds: number[];
    onSelect: (fileIds: number[]) => void;
}) {
    const { t } = useTranslation();
    const count = selectedIds.length;
    const allSelected = count === fileIds.length;
    const tooMany = count > MAX_ZIP_FILES;

    return (
        <div className="flex min-h-12 flex-wrap items-center gap-3 rounded-lg border px-4 py-1.5">
            <label className="flex cursor-pointer items-center gap-2 text-sm">
                <Checkbox
                    checked={allSelected || (count > 0 && 'indeterminate')}
                    onCheckedChange={() => onSelect(allSelected ? [] : fileIds)}
                />
                {count > 0 ? `${count} ${t('selected')}` : t('Select all')}
            </label>

            {tooMany && (
                <span className="text-xs text-destructive">
                    {t('Select up to 100 photos for one download.')}
                </span>
            )}
            {count > 0 && !tooMany && (
                <Button asChild size="sm" className="ml-auto h-8">
                    <a href={downloadUrl(selectedIds)}>
                        <Download className="mr-1.5 size-4" />
                        {t('Download selected')}
                    </a>
                </Button>
            )}
        </div>
    );
}
