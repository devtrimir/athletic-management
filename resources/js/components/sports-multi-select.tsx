import { CheckIcon, ChevronsUpDownIcon } from 'lucide-react';
import { useState } from 'react';

import { Badge } from '@/components/ui/badge';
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
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';

type SportOption = { id: number; name: string; name_en?: string | null };

type Props = {
    value: string[];
    onValueChange: (value: string[]) => void;
    sports: SportOption[];
    placeholder?: string;
    id?: string;
};

export function SportsMultiSelect({
    value,
    onValueChange,
    sports,
    placeholder,
    id,
}: Props) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const [draftValue, setDraftValue] = useState<string[]>(value);

    const selectedSports = sports.filter((sport) =>
        value.includes(String(sport.id)),
    );
    const draftSelectedSports = sports.filter((sport) =>
        draftValue.includes(String(sport.id)),
    );

    function toggleSport(sportId: string) {
        setDraftValue((current) =>
            current.includes(sportId)
                ? current.filter((id) => id !== sportId)
                : [...current, sportId],
        );
    }

    return (
        <Popover
            open={open}
            onOpenChange={(nextOpen) => {
                setOpen(nextOpen);

                if (nextOpen) {
                    setDraftValue(value);
                }
            }}
        >
            <PopoverTrigger asChild>
                <Button
                    id={id}
                    type="button"
                    variant="outline"
                    role="combobox"
                    className={cn(
                        'h-9 w-full justify-between px-3 font-normal',
                        selectedSports.length === 0 && 'text-muted-foreground',
                    )}
                >
                    <span className="flex min-w-0 items-center gap-1.5">
                        {selectedSports.length === 0 ? (
                            <span className="truncate">
                                {placeholder ?? t('Select sports')}
                            </span>
                        ) : (
                            <>
                                <span className="truncate">
                                    {selectedSports
                                        .slice(0, 2)
                                        .map(({ name }) => name)
                                        .join(', ')}
                                </span>
                                {selectedSports.length > 2 && (
                                    <Badge
                                        variant="secondary"
                                        className="shrink-0 px-1.5 py-0 text-[10px]"
                                    >
                                        +{selectedSports.length - 2}
                                    </Badge>
                                )}
                            </>
                        )}
                    </span>
                    <ChevronsUpDownIcon className="ml-2 size-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent
                className="w-[--radix-popover-trigger-width] p-0"
                align="start"
            >
                <Command>
                    <CommandInput placeholder={t('Search sports…')} />
                    <CommandList className="max-h-64">
                        <CommandEmpty>{t('No results.')}</CommandEmpty>
                        <CommandGroup>
                            {sports.map((sport) => {
                                const sportId = String(sport.id);
                                const selected = draftValue.includes(sportId);
                                const searchable = [sport.name, sport.name_en]
                                    .filter(
                                        (value): value is string =>
                                            typeof value === 'string' &&
                                            value.length > 0,
                                    )
                                    .join(' ');

                                return (
                                    <CommandItem
                                        key={sport.id}
                                        value={searchable}
                                        onSelect={() => toggleSport(sportId)}
                                    >
                                        <CheckIcon
                                            className={cn(
                                                'mr-2 size-4',
                                                selected
                                                    ? 'opacity-100'
                                                    : 'opacity-0',
                                            )}
                                        />
                                        <span className="truncate">
                                            {sport.name}
                                        </span>
                                    </CommandItem>
                                );
                            })}
                        </CommandGroup>
                    </CommandList>
                    <div className="border-t bg-background p-2">
                        <div className="mb-2 text-xs text-muted-foreground">
                            {draftSelectedSports.length === 0
                                ? t('No sports selected yet.')
                                : `${draftSelectedSports.length} ${draftSelectedSports.length === 1 ? t('sport') : t('sports')} ${t('selected')}. ${t('Press Okay to confirm, then Save.')}`}
                        </div>
                        <div className="flex items-center justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    setDraftValue(value);
                                    setOpen(false);
                                }}
                            >
                                {t('Cancel')}
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                onClick={() => {
                                    onValueChange(draftValue);
                                    setOpen(false);
                                }}
                            >
                                {t('Okay')}
                            </Button>
                        </div>
                    </div>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
