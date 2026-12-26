import { useState } from 'react';
import { useIdSelection } from '@/components/teams/show/use-id-selection';
import type { ExternalCoachesIndexProps } from './types';

/**
 * Coaches ticked for the print and the CSV file. The CSV file is made from the
 * rows on screen, so another page or filter starts with nothing ticked.
 */
export function useCoachSelection({
    externalCoaches,
    filters,
    perPage,
}: Pick<ExternalCoachesIndexProps, 'externalCoaches' | 'filters' | 'perPage'>) {
    const selection = useIdSelection();
    const currentList = JSON.stringify([
        externalCoaches.current_page,
        perPage,
        filters,
    ]);
    const [selectedList, setSelectedList] = useState(currentList);

    if (selectedList !== currentList) {
        setSelectedList(currentList);
        selection.clear();
    }

    return selection;
}
