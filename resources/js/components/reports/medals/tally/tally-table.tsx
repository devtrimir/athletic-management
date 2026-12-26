import { ListingTable } from '@/components/data-table/listing-table';
import {
    ListingCell,
    SerialCell,
    SerialHead,
    listingHeadCellClass,
} from '@/components/data-table/table-primitives';
import { MedalBadge } from '@/components/shared/medal-badge';
import {
    TableBody,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { MEDAL_TYPES } from '@/lib/medals';
import { cn } from '@/lib/utils';
import { CountBadge, DisplayOnlyBadge } from './count-badges';
import { countedMedals, tallyTotals } from './tally-totals';
import type { TallyCounts, TallyRow } from './types';

const centeredHeadClass = cn(listingHeadCellClass, 'text-center');

function CountCells({
    counts,
    isTotal = false,
}: {
    counts: TallyCounts;
    isTotal?: boolean;
}) {
    const counted = countedMedals(counts);

    return (
        <>
            {MEDAL_TYPES.map((medal) => (
                <ListingCell key={medal} className="text-center">
                    <CountBadge value={counts[medal]} />
                </ListingCell>
            ))}
            <ListingCell className="text-center">
                <CountBadge value={counted} strong={isTotal || counted > 0} />
            </ListingCell>
            <ListingCell className="text-center">
                <DisplayOnlyBadge value={counts.display_only} />
            </ListingCell>
        </>
    );
}

export function TallyTable({
    rows,
    onOpenTier,
}: {
    rows: TallyRow[];
    onOpenTier: (tierCode: string) => void;
}) {
    const { t } = useTranslation();

    return (
        <ListingTable minWidth={900}>
            <colgroup>
                <col style={{ width: 44 }} />
                <col />
                <col span={6} style={{ width: '11%' }} />
            </colgroup>
            <TableHeader className="sticky top-0 z-20">
                <TableRow>
                    <SerialHead />
                    <TableHead className={listingHeadCellClass}>
                        {t('Tier')}
                    </TableHead>
                    {MEDAL_TYPES.map((medal) => (
                        <TableHead key={medal} className={centeredHeadClass}>
                            <MedalBadge medal={medal} />
                        </TableHead>
                    ))}
                    <TableHead className={centeredHeadClass}>
                        {t('Calculated')}
                    </TableHead>
                    <TableHead className={centeredHeadClass}>
                        {t('Display only')}
                    </TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {rows.map((row, index) => (
                    <TableRow
                        key={row.tier.code}
                        className="cursor-pointer"
                        onClick={() => onOpenTier(row.tier.code)}
                    >
                        <SerialCell number={index + 1} />
                        <ListingCell>
                            <div className="font-medium">{row.tier.label}</div>
                            <div className="text-xs text-muted-foreground">
                                {row.tier.code}
                            </div>
                        </ListingCell>
                        <CountCells counts={row} />
                    </TableRow>
                ))}
                {rows.length > 1 && (
                    <TableRow className="border-t-2 bg-muted/40 font-bold">
                        <ListingCell />
                        <ListingCell>{t('Total')}</ListingCell>
                        <CountCells counts={tallyTotals(rows)} isTotal />
                    </TableRow>
                )}
            </TableBody>
        </ListingTable>
    );
}
