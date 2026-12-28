import { FileSpreadsheet, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Picture of a chosen photo, or an icon for other files. The className sets its size. */
export function FileThumbnail({
    file,
    className,
}: {
    file: File;
    className: string;
}) {
    if (!file.type.startsWith('image/')) {
        const Icon = /\.(xlsx?|csv)$/i.test(file.name)
            ? FileSpreadsheet
            : FileText;

        return (
            <span
                className={cn(
                    'flex shrink-0 items-center justify-center bg-muted text-muted-foreground',
                    className,
                )}
            >
                <Icon className="size-1/2 max-h-9 max-w-9" strokeWidth={1.5} />
            </span>
        );
    }

    return (
        <img
            alt=""
            className={cn('shrink-0 bg-muted object-cover', className)}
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
