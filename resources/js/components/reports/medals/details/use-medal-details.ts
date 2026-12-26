import { useEffect, useState } from 'react';
import MedalsDetailController from '@/actions/App/Http/Controllers/Api/V1/MedalsDetailController';
import type { PaginatedListing } from '@/components/listing-pagination';
import { useQuickViewData } from '@/hooks/use-quick-view-data';
import type { MedalType } from '@/lib/medals';
import type { MedalFiltersState } from '../filters/use-medal-filters';
import type { MedalRow } from '../types';

export type MedalDetails = PaginatedListing & {
    data: MedalRow[];
    medal_counts: Record<MedalType, number>;
    medal_total: number;
};

/** One page of the medals that match the filters. */
export function useMedalDetails(
    { filters, memberSearch, buildQuery }: MedalFiltersState,
    isOpen: boolean,
) {
    const [perPage, setPerPage] = useState(25);
    const [page, setPage] = useState(1);
    const query = buildQuery({ per_page: perPage, page });
    const { data, error, loading } = useQuickViewData<MedalDetails>(
        MedalsDetailController.url({ query }),
        isOpen,
        { keepOldData: true },
    );

    // Other filters give another list, so start again from its first page.
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setPage(1);
    }, [filters, memberSearch, perPage]);

    return {
        details: data,
        perPage,
        setPerPage,
        setPage,
        error,
        loading: loading || (!data && !error),
    };
}
