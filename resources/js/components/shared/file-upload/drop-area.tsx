import { Upload } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import { FileInput } from './file-input';
import { fileRuleLabel } from './file-rules';
import type { FileRule } from './file-rules';
import { useFileDrop } from './use-file-drop';

/**
 * Field to choose files or drop them on. The "row" fits between the inputs of a
 * form, the "area" is for places where the upload is the main thing to do.
 */
export function DropArea({
    title,
    rule,
    note,
    variant = 'row',
    multiple = false,
    disabled = false,
    className,
    onFiles,
}: {
    title: string;
    rule: FileRule;
    note?: string;
    variant?: 'row' | 'area';
    multiple?: boolean;
    disabled?: boolean;
    className?: string;
    onFiles: (files: File[]) => void;
}) {
    const { t } = useTranslation();
    const { isDragging, dropProps } = useFileDrop({ onFiles, disabled });
    const isArea = variant === 'area';

    return (
        <label
            {...dropProps}
            className={cn(
                '@container relative block min-w-0 cursor-pointer rounded-lg border border-dashed border-input bg-muted/30 transition-colors hover:border-muted-foreground/50 hover:bg-muted/50 has-focus-visible:border-ring has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50',
                isArea && 'rounded-xl border-2',
                isDragging &&
                    'border-primary bg-primary/5 hover:border-primary hover:bg-primary/5',
                disabled && 'pointer-events-none opacity-50',
                className,
            )}
        >
            <span
                className={cn(
                    'flex items-center gap-3 p-3',
                    isArea &&
                        'h-full flex-col justify-center px-4 py-6 text-center',
                )}
            >
                <span
                    className={cn(
                        'shrink-0 transition-transform',
                        isArea
                            ? 'rounded-full bg-primary/10 p-3 text-primary'
                            : 'rounded-md bg-background p-2 text-muted-foreground shadow-sm',
                        isDragging && 'scale-110 text-primary',
                    )}
                >
                    <Upload className={isArea ? 'size-5' : 'size-4'} />
                </span>
                <span
                    className={cn('min-w-0 space-y-0.5', !isArea && 'flex-1')}
                >
                    <span className="block text-sm font-medium break-words">
                        {isDragging ? t('Drop here') : title}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                        {fileRuleLabel(rule, t)}
                    </span>
                    {note && (
                        <span className="block text-xs break-words text-muted-foreground">
                            {note}
                        </span>
                    )}
                </span>
                {!isArea && (
                    // Only where there is room: the whole field can be clicked.
                    <span
                        aria-hidden
                        className={cn(
                            buttonVariants({ variant: 'outline', size: 'sm' }),
                            'hidden @sm:inline-flex',
                        )}
                    >
                        {t('Choose file')}
                    </span>
                )}
            </span>
            <FileInput
                rule={rule}
                multiple={multiple}
                disabled={disabled}
                onFiles={onFiles}
            />
        </label>
    );
}
