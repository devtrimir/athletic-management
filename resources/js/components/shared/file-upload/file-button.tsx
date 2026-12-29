import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { FileInput } from './file-input';
import type { FileRule } from './file-rules';

/** Button that opens the file chooser. */
export function FileButton({
    rule,
    disabled = false,
    onFiles,
    children,
}: {
    rule: FileRule;
    disabled?: boolean;
    onFiles: (files: File[]) => void;
    children: ReactNode;
}) {
    return (
        <Button asChild variant="outline" size="sm">
            <label
                className={cn(
                    'relative cursor-pointer has-focus-visible:border-ring has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50',
                    disabled && 'pointer-events-none opacity-50',
                )}
            >
                {children}
                <FileInput rule={rule} disabled={disabled} onFiles={onFiles} />
            </label>
        </Button>
    );
}
