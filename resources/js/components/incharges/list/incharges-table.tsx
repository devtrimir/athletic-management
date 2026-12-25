import { ListingTable } from '@/components/data-table/listing-layout';
import {
    listingHeadCellClass,
    stickyLeftHeadCellClass,
    stickyRightHeadCellClass,
} from '@/components/data-table/table-primitives';
import {
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import type { RankOption } from '@/lib/ranks';
import { rankLabel } from '@/lib/ranks';
import { cn } from '@/lib/utils';
import { InchargeRows } from './incharge-rows';
import { STICKY_LEFT } from './sticky-columns';
import type { PaginatedIncharges } from './types';

const STICKY_HEADS = [
    { label: 'S.No.', left: STICKY_LEFT.sno },
    { label: 'PNO', left: STICKY_LEFT.pno },
    { label: 'Rank', left: STICKY_LEFT.rank },
    { label: 'Name', left: STICKY_LEFT.name },
];
const TEAM_HEADS = ['S.No.', 'Team', 'Session', 'Location', 'Assigned at'];

function ColumnWidths() {
    return (
        <colgroup>
            <col className="w-11" />
            <col className="w-[110px]" />
            <col className="w-[120px]" />
            <col className="w-[200px]" />
            <col className="w-11" />
            <col />
            <col className="w-[110px]" />
            <col className="w-[180px]" />
            <col className="w-[110px]" />
            <col className="w-[84px]" />
        </colgroup>
    );
}

function HeaderRow() {
    const { t } = useTranslation();

    return (
        <TableRow className="hover:bg-transparent">
            {STICKY_HEADS.map(({ label, left }) => (
                <TableHead
                    key={label}
                    style={{ left }}
                    className={cn(
                        listingHeadCellClass,
                        stickyLeftHeadCellClass,
                    )}
                >
                    {t(label)}
                </TableHead>
            ))}
            {TEAM_HEADS.map((label) => (
                <TableHead key={label} className={listingHeadCellClass}>
                    {t(label)}
                </TableHead>
            ))}
            <TableHead
                className={cn(
                    listingHeadCellClass,
                    stickyRightHeadCellClass,
                    'text-right',
                )}
            >
                {t('Actions')}
            </TableHead>
        </TableRow>
    );
}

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
            <ColumnWidths />
            <TableHeader className="sticky top-0 z-20">
                <HeaderRow />
            </TableHeader>
            <TableBody>
                {incharges.data.length === 0 && (
                    <TableRow>
                        <TableCell
                            colSpan={10}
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
