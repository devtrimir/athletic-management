import { FileSpreadsheet, FileText, ImageIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

const LOOKS = {
    pdf: {
        icon: FileText,
        colors: 'bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400',
    },
    sheet: {
        icon: FileSpreadsheet,
        colors: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
    },
    photo: {
        icon: ImageIcon,
        colors: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400',
    },
    other: { icon: FileText, colors: 'bg-muted text-muted-foreground' },
};

function lookOf(ending: string): keyof typeof LOOKS {
    if (ending === 'pdf') {
        return 'pdf';
    }

    if (['xlsx', 'xls', 'csv'].includes(ending)) {
        return 'sheet';
    }

    if (['jpg', 'jpeg', 'png', 'webp'].includes(ending)) {
        return 'photo';
    }

    return 'other';
}

/** Coloured sign with the kind of a file, such as PDF, taken from its name. */
export function FileTypeBadge({
    fileName,
    className,
}: {
    fileName: string;
    className?: string;
}) {
    const ending = fileName.split('.').pop()?.toLowerCase() ?? '';
    const look = lookOf(ending);
    const { icon: Icon, colors } = LOOKS[look];

    return (
        <span
            className={cn(
                'flex shrink-0 flex-col items-center justify-center gap-0.5 rounded-lg',
                colors,
                className,
            )}
        >
            <Icon className="size-4" />
            {look !== 'other' && (
                <span className="text-[9px] leading-none font-bold uppercase">
                    {ending}
                </span>
            )}
        </span>
    );
}
