import { FileText } from 'lucide-react';
import { TONES } from '@/lib/icon-tones';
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
    const tone = kind?.tone ?? TONES.slate;

    return (
        <span
            className={cn(
                'flex shrink-0 flex-col items-center justify-center gap-0.5 rounded-lg',
                tone.text,
                tone.tile,
                className,
            )}
        >
            <Icon className="size-4 fill-current/20" />
            {kind && (
                <span className="text-[9px] leading-none font-bold uppercase">
                    {ending}
                </span>
            )}
        </span>
    );
}
