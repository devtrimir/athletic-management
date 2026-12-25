import { useHttp } from '@inertiajs/react';
import { Check, ChevronsUpDown, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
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

    const isSelected = (option: Option) =>
        selectedIds.includes(String(option.id));

    function choose(option: Option): void {
        onSelect(isSelected(option) ? null : option);
        setOpen(false);
    }

    /** The clear button is inside the button that opens the list. */
    function clear(event: MouseEvent): void {
        event.preventDefault();
        event.stopPropagation();
        onSelect(null);
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    type="button"
                    variant="outline"
                    role="combobox"
                    disabled={disabled}
                    className={cn(
                        'h-8 justify-between px-3 text-xs font-normal',
                        !selected && 'text-muted-foreground',
                        className,
                    )}
                >
                    <span className="flex min-w-0 items-center gap-1.5">
                        <span className="truncate">
                            {selected?.name ?? placeholder}
                        </span>
                    </span>
                    <span className="ml-2 flex shrink-0 items-center gap-1">
                        {selected && (
                            <button
                                type="button"
                                className="rounded-sm p-0.5 opacity-60 hover:bg-muted hover:opacity-100"
                                onClick={clear}
                                aria-label={clearLabel}
                            >
                                <X className="size-3" />
                            </button>
                        )}
                        <ChevronsUpDown className="size-3.5 opacity-50" />
                    </span>
                </Button>
            </PopoverTrigger>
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
