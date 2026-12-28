import { cn } from '@/lib/utils';
import { FileTypeBadge } from './file-type-badge';

/** Small picture of a chosen photo, or a badge for other files. */
export function FileThumbnail({
    file,
    className,
}: {
    file: File;
    /** Sets the size. */
    className: string;
}) {
    if (!file.type.startsWith('image/')) {
        return <FileTypeBadge fileName={file.name} className={className} />;
    }

    return (
        <img
            alt=""
            className={cn(
                'shrink-0 rounded-lg border bg-muted object-cover',
                className,
            )}
            ref={(image) => {
                if (!image) {
                    return;
                }

                const url = URL.createObjectURL(file);
                image.src = url;

                return () => URL.revokeObjectURL(url);
            }}
        />
    );
}
