import { createColumnHelper } from '@tanstack/react-table';
import type { CoachTableFeatures } from '@/components/coaches/coach-table-features';
import { formatDate } from '@/lib/dates';
import { rankLabel } from '@/lib/ranks';
import type { RankOption } from '@/lib/ranks';
import { statusLabel } from '@/lib/service-status';
import { DETAIL_COLUMNS } from './table-columns';
import type { DetailColumnId } from './table-columns';
import type { CoachDetails } from './types';

function detailValues(
    details: CoachDetails,
    ranks: RankOption[],
    t: (key: string) => string,
): Record<DetailColumnId, string | null> {
    return {
        full_name_en: details.full_name_en,
        father_name: details.father_name,
        dob: formatDate(details.date_of_birth),
        home_district: details.resolved_home_district,
        address: details.address,
        joining_date: formatDate(details.joining_date),
        initial_rank: rankLabel(details.initial_rank, ranks),
        promotion_date: formatDate(details.promotion_date),
        status: details.coach_status && statusLabel(details.coach_status, t),
    };
}

/** The columns that both coach tables share. `detailsOf` finds the details in a row. */
export function detailColumns<TRow extends object>(
    detailsOf: (row: TRow) => CoachDetails,
    ranks: RankOption[],
    t: (key: string) => string,
) {
    const columnHelper = createColumnHelper<CoachTableFeatures, TRow>();

    return (Object.keys(DETAIL_COLUMNS) as DetailColumnId[]).map((id) =>
        columnHelper.display({
            id,
            header: t(DETAIL_COLUMNS[id].label),
            cell: ({ row }) =>
                detailValues(detailsOf(row.original), ranks, t)[id] || '-',
        }),
    );
}
