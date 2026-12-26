import {
    ActionsHead,
    ListingColumnHeads,
    ListingColumnWidths,
} from '@/components/data-table/listing-columns';
import { ListingTable } from '@/components/data-table/listing-table';
import {
    TableBody,
    TableCell,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import type { RankOption } from '@/lib/ranks';
import { rankLabel } from '@/lib/ranks';
import { InchargeRows } from './incharge-rows';
import {
    ACTIONS_WIDTH,
    COLUMN_COUNT,
    PERSON_COLUMNS,
    TEAM_COLUMNS,
} from './table-columns';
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
        <ListingTable minWidth={1200}>
            <colgroup>
                <ListingColumnWidths columns={PERSON_COLUMNS} />
                <ListingColumnWidths columns={TEAM_COLUMNS} />
                <col style={{ width: ACTIONS_WIDTH }} />
            </colgroup>
            <TableHeader className="sticky top-0 z-20">
                <TableRow className="hover:bg-transparent">
                    <ListingColumnHeads columns={PERSON_COLUMNS} />
                    <ListingColumnHeads columns={TEAM_COLUMNS} />
                    <ActionsHead />
                </TableRow>
            </TableHeader>
            <TableBody>
                {incharges.data.length === 0 && (
                    <TableRow>
                        <TableCell
                            colSpan={COLUMN_COUNT}
                            className="py-12 text-center text-muted-foreground"
                        >
                            {t('No team prabhari found.')}
                        </TableCell>
                    </TableRow>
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
