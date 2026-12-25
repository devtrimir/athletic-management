import type { ComponentProps } from 'react';
import { OptionMultiSelect } from '@/components/option-multi-select';
import { Input } from '@/components/ui/input';
import type { ListFilterKey, TextFilterKey } from './types';
import type { MedalFiltersState } from './use-medal-filters';

/** Multi-select for one filter of the report. */
export function ListFilterField({
    state,
    name,
    ...selectProps
}: {
    state: MedalFiltersState;
    name: ListFilterKey;
} & Omit<ComponentProps<typeof OptionMultiSelect>, 'value' | 'onValueChange'>) {
    return (
        <OptionMultiSelect
            value={state.filters[name]}
            onValueChange={(value) => state.setFilter(name, value)}
            {...selectProps}
        />
    );
}

/** Text, number or date box for one filter of the report. */
export function TextFilterField({
    state,
    name,
    ...inputProps
}: {
    state: MedalFiltersState;
    name: TextFilterKey;
} & Pick<ComponentProps<typeof Input>, 'type' | 'min' | 'placeholder'>) {
    return (
        <Input
            value={state.filters[name]}
            onChange={(event) => state.setFilter(name, event.target.value)}
            className="h-9"
            {...inputProps}
        />
    );
}
