import { ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { MediaImage } from './media-image';
import type { MediaFile } from './types';

/** Full-screen gallery. The arrow keys step through the photos. */
export function Lightbox({
    files,
    index,
    onClose,
}: {
    files: MediaFile[];
    index: number;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const [current, setCurrent] = useState(index);
    const file = files[current];
    const details = [
        file.tag,
        file.uploaded_by && `${t('Uploaded by')} ${file.uploaded_by.name}`,
        formatDate(file.created_at),
    ];

    function step(offset: number): void {
        setCurrent((current + offset + files.length) % files.length);
    }

    function handleKeyDown(event: KeyboardEvent): void {
        if (event.key === 'ArrowLeft') {
            step(-1);
        }

        if (event.key === 'ArrowRight') {
            step(1);
        }
    }

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent
                onKeyDown={handleKeyDown}
                className="h-dvh max-h-dvh w-screen max-w-none gap-0 overflow-hidden rounded-none p-0 sm:max-w-none"
            >
                <DialogHeader className="border-b px-4 py-3 pr-12 text-left">
                    <DialogTitle className="truncate text-base">
                        {file.caption ?? file.original_name}
                    </DialogTitle>
                    <DialogDescription className="truncate text-xs">
                        {details.filter(Boolean).join(' · ')}
                    </DialogDescription>
                </DialogHeader>

                <div className="relative flex min-h-0 flex-1 items-center justify-center bg-muted/40 p-4">
                    <MediaImage
                        key={file.id}
                        file={file}
                        fullSize
                        className="max-h-full max-w-full rounded-lg object-contain"
                    />
                    {files.length > 1 && (
                        <>
                            <Button
                                variant="secondary"
                                size="icon"
                                className="absolute left-4 rounded-full shadow"
                                aria-label={t('Previous')}
                                onClick={() => step(-1)}
                            >
                                <ChevronLeft className="size-5" />
                            </Button>
                            <Button
                                variant="secondary"
                                size="icon"
                                className="absolute right-4 rounded-full shadow"
                                aria-label={t('Next')}
                                onClick={() => step(1)}
                            >
                                <ChevronRight className="size-5" />
                            </Button>
                        </>
                    )}
                </div>

                <div className="flex items-center justify-between border-t px-4 py-3">
                    <span className="text-xs text-muted-foreground tabular-nums">
                        {current + 1} / {files.length}
                    </span>
                    <Button asChild variant="outline" size="sm">
                        <a href={file.download_url}>
                            <Download className="mr-1.5 size-4" />
                            {t('Download')}
                        </a>
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
