import {
    EmptyRow,
    ListingColumnHeads,
} from '@/components/data-table/listing-columns';
import { ListingTable } from '@/components/data-table/listing-table';
import { TableBody, TableHeader, TableRow } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import type { RankOption } from '@/lib/ranks';
import { rankLabel } from '@/lib/ranks';
import { InchargeRows } from './incharge-rows';
import type { PaginatedIncharges } from './types';

export function InchargesTable({
    incharges,
    ranks,
}: {
    incharges: PaginatedIncharges;
    ranks: RankOption[];
}) {
    const { t } = useTranslation();

    return (
        <ListingTable>
            <TableHeader className="sticky top-0 z-20">
                <TableRow className="hover:bg-transparent">
                    <ListingColumnHeads />
                </TableRow>
            </TableHeader>
            <TableBody>
                {incharges.data.length === 0 && (
                    <EmptyRow>{t('No team prabhari found.')}</EmptyRow>
                )}
                {incharges.data.map((incharge, index) => (
                    <InchargeRows
                        key={incharge.id}
                        incharge={incharge}
                        serialNumber={(incharges.from ?? 1) + index}
                        rank={rankLabel(incharge.rank, ranks)}
                    />
                ))}
            </TableBody>
        </ListingTable>
    );
}
