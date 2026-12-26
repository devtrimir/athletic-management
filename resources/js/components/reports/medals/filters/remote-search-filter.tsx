import { useHttp } from '@inertiajs/react';
import { Check, ChevronsUpDown, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '@/components/ui/command';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { Skeleton } from '@/components/ui/skeleton';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';

type SearchOption = { id: number; name: string };

/** Filter with one choice from a long list that is searched on the server. */
export function RemoteSearchFilter<Option extends SearchOption>({
    selected,
    selectedIds,
    onSelect,
    searchUrl,
    details,
    placeholder,
    searchPlaceholder,
    clearLabel,
    className,
    disabled = false,
}: {
    /** Unknown when the choice comes from the page address. */
    selected: Option | null;
    selectedIds: string[];
    onSelect: (option: Option | null) => void;
    searchUrl: (search: string) => string;
    /** Second line of an option. */
    details: (option: Option) => string | null | undefined;
    placeholder: string;
    searchPlaceholder: string;
    clearLabel: string;
    className: string;
    disabled?: boolean;
}) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const [results, setResults] = useState<Option[]>([]);
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
    const { get, cancel, processing } = useHttp<
        Record<string, never>,
        { data: Option[] }
    >({});

    const load = useCallback(
        (url: string) => {
            cancel();
            get(url, {
                onSuccess: (response) => setResults(response.data ?? []),
                onError: () => setResults([]),
            });
        },
        [cancel, get],
    );

    const unfilteredUrl = searchUrl('');

    useEffect(() => {
        if (open) {
            load(unfilteredUrl);
        }
    }, [load, open, unfilteredUrl]);

    function search(text: string): void {
        clearTimeout(timer.current);
        timer.current = setTimeout(() => load(searchUrl(text.trim())), 250);
    }

    const hasSelection = selectedIds.length > 0;
    const isSelected = (option: Option) =>
        selectedIds.includes(String(option.id));

    function choose(option: Option): void {
        onSelect(isSelected(option) ? null : option);
        setOpen(false);
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <div className={cn('relative', className)}>
                <PopoverTrigger asChild>
                    <Button
                        type="button"
                        variant="outline"
                        role="combobox"
                        disabled={disabled}
                        className={cn(
                            'h-8 w-full justify-between px-3 text-xs font-normal',
                            !hasSelection && 'text-muted-foreground',
                        )}
                    >
                        {/* Room for the arrow and the clear button. */}
                        <span
                            className={cn(
                                'truncate',
                                hasSelection ? 'mr-10' : 'mr-5',
                            )}
                        >
                            {selected?.name ?? placeholder}
                        </span>
                        <ChevronsUpDown className="absolute right-3 size-3.5 opacity-50" />
                    </Button>
                </PopoverTrigger>
                {/* Beside the other button, because buttons cannot be nested. */}
                {hasSelection && (
                    <button
                        type="button"
                        className="absolute top-1/2 right-8 -translate-y-1/2 rounded-sm p-0.5 opacity-60 hover:bg-muted hover:opacity-100"
                        onClick={() => onSelect(null)}
                        aria-label={clearLabel}
                    >
                        <X className="size-3" />
                    </button>
                )}
            </div>
            <PopoverContent className="w-[360px] p-0" align="start">
                <Command shouldFilter={false}>
                    <CommandInput
                        placeholder={searchPlaceholder}
                        onValueChange={search}
                    />
                    <CommandList className="max-h-72">
                        {processing && (
                            <div className="space-y-1 p-2">
                                <Skeleton className="h-8 w-full" />
                                <Skeleton className="h-8 w-full" />
                            </div>
                        )}
                        {!processing && results.length === 0 && (
                            <CommandEmpty>{t('No results.')}</CommandEmpty>
                        )}
                        <CommandGroup>
                            {results.map((option) => (
                                <CommandItem
                                    key={option.id}
                                    value={String(option.id)}
                                    onSelect={() => choose(option)}
                                >
                                    <Check
                                        className={cn(
                                            'mr-2 size-4',
                                            isSelected(option)
                                                ? 'opacity-100'
                                                : 'opacity-0',
                                        )}
                                    />
                                    <div className="min-w-0">
                                        <div className="truncate font-medium">
                                            {option.name}
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            {details(option)}
                                        </div>
                                    </div>
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
