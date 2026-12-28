import { FileText } from 'lucide-react';
import { cn } from '@/lib/utils';
import { fileKind } from './file-kinds';

/** Coloured sign with the kind of a file, such as PDF, taken from its name. */
export function FileTypeBadge({
    fileName,
    className,
}: {
    fileName: string;
    className?: string;
}) {
    const ending = fileName.split('.').pop()?.toLowerCase() ?? '';
    const kind = fileKind(ending);
    const Icon = kind?.icon ?? FileText;

    return (
        <span
            className={cn(
                'flex shrink-0 flex-col items-center justify-center gap-0.5 rounded-lg',
                kind?.colors ?? 'bg-muted text-muted-foreground',
                className,
            )}
        >
            <Icon className="size-4" />
            {kind && (
                <span className="text-[9px] leading-none font-bold uppercase">
                    {ending}
                </span>
            )}
        </span>
    );
}
