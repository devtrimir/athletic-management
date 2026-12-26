import { ChevronDown, X } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';

/** Compact popover filter trigger used in listing filter bars. */
export function FilterPill({
    label,
    activeLabel,
    activeLabelClass = 'max-w-24',
    onClear,
    children,
}: {
    label: string;
    activeLabel?: string;
    /** For values that need more room than a name, such as a date range. */
    activeLabelClass?: string;
    onClear: () => void;
    children: ReactNode;
}) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const isActive = !!activeLabel;

    function clear() {
        onClear();
        setOpen(false);
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            {/* Two buttons side by side: a button inside a button is not valid. */}
            <div
                className={cn(
                    'inline-flex h-8 items-center rounded-md border text-xs font-medium transition-colors',
                    isActive
                        ? 'border-primary/40 bg-primary/8 text-primary hover:bg-primary/12'
                        : 'border-input bg-background text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                )}
            >
                <PopoverTrigger asChild>
                    <button
                        type="button"
                        className={cn(
                            'inline-flex h-full items-center gap-1.5 rounded-md pl-3',
                            isActive ? 'pr-1.5' : 'pr-3',
                        )}
                    >
                        <span>{label}</span>
                        {isActive ? (
                            <span className="inline-flex animate-in items-center gap-1.5 duration-150 fade-in-0">
                                <span className="text-primary/50">·</span>
                                <span
                                    className={cn(
                                        'truncate font-semibold',
                                        activeLabelClass,
                                    )}
                                >
                                    {activeLabel}
                                </span>
                            </span>
                        ) : (
                            <ChevronDown className="size-3 opacity-50" />
                        )}
                    </button>
                </PopoverTrigger>
                {isActive && (
                    <button
                        type="button"
                        aria-label={t('Clear :name').replace(':name', label)}
                        className="mr-2 flex size-5 items-center justify-center rounded-sm opacity-60 hover:opacity-100"
                        onClick={clear}
                    >
                        <X className="size-3" />
                    </button>
                )}
            </div>
            <PopoverContent align="start" className="w-auto p-0">
                {children}
            </PopoverContent>
        </Popover>
    );
}
