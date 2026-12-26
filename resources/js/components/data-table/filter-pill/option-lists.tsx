import { Check } from 'lucide-react';
import type { FilterOption } from '@/components/shared/filter-select';
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '@/components/ui/command';
import { cn } from '@/lib/utils';

type SingleChoice = {
    options: FilterOption[];
    value: string | undefined;
    /** Picking the chosen option again clears it. */
    onSelect: (value: string | undefined) => void;
};

function CheckMark({ visible }: { visible: boolean }) {
    return (
        <Check
            className={cn(
                'size-3.5 shrink-0',
                visible ? 'opacity-100' : 'opacity-0',
            )}
        />
    );
}

export function OptionList({ options, value, onSelect }: SingleChoice) {
    return (
        <div className="py-1">
            {options.map((option) => (
                <button
                    key={option.value}
                    type="button"
                    className="flex w-full items-center gap-2 px-3 py-1.5 text-sm hover:bg-accent"
                    onClick={() =>
                        onSelect(
                            value === option.value ? undefined : option.value,
                        )
                    }
                >
                    <CheckMark visible={value === option.value} />
                    {option.label}
                </button>
            ))}
        </div>
    );
}

export function SearchableOptionList({
    options,
    value,
    onSelect,
    searchPlaceholder,
}: SingleChoice & { searchPlaceholder: string }) {
    return (
        <SearchableList
            options={options}
            selected={value === undefined ? [] : [value]}
            onPick={(picked) => onSelect(value === picked ? undefined : picked)}
            searchPlaceholder={searchPlaceholder}
            className="w-56"
            listClassName="max-h-52"
        />
    );
}

/** Searchable list where several options can be ticked at once. */
export function MultiOptionList({
    options,
    value,
    onChange,
    searchPlaceholder,
}: {
    options: FilterOption[];
    value: string[];
    onChange: (value: string[]) => void;
    searchPlaceholder: string;
}) {
    function toggle(picked: string) {
        onChange(
            value.includes(picked)
                ? value.filter((item) => item !== picked)
                : [...value, picked],
        );
    }

    return (
        <SearchableList
            options={options}
            selected={value}
            onPick={toggle}
            searchPlaceholder={searchPlaceholder}
            className="w-60"
            listClassName="max-h-56"
        />
    );
}

function SearchableList({
    options,
    selected,
    onPick,
    searchPlaceholder,
    className,
    listClassName,
}: {
    options: FilterOption[];
    selected: string[];
    onPick: (value: string) => void;
    searchPlaceholder: string;
    className: string;
    listClassName: string;
}) {
    return (
        <Command className={className}>
            <CommandInput
                placeholder={searchPlaceholder}
                className="h-8 text-sm"
            />
            <CommandList className={listClassName}>
                <CommandEmpty>—</CommandEmpty>
                <CommandGroup>
                    {options.map((option) => (
                        <CommandItem
                            key={option.value}
                            value={option.label}
                            onSelect={() => onPick(option.value)}
                            className="gap-2"
                        >
                            <CheckMark
                                visible={selected.includes(option.value)}
                            />
                            {option.label}
                        </CommandItem>
                    ))}
                </CommandGroup>
            </CommandList>
        </Command>
    );
}
