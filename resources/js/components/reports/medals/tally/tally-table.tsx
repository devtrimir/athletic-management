import { ListingTable } from '@/components/data-table/listing-table';
import {
    ListingCell,
    ListingHead,
    SerialCell,
} from '@/components/data-table/table-primitives';
import { MedalBadge } from '@/components/shared/medal-badge';
import { TableBody, TableHeader, TableRow } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { MEDAL_TYPES } from '@/lib/medals';
import { CountBadge, DisplayOnlyBadge } from './count-badges';
import { countedMedals, tallyTotals } from './tally-totals';
import type { TallyCounts, TallyRow } from './types';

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
                <ListingCell key={medal} column={medal} className="text-center">
                    <CountBadge value={counts[medal]} />
                </ListingCell>
            ))}
            <ListingCell column="total" className="text-center">
                <CountBadge value={counted} strong={isTotal || counted > 0} />
            </ListingCell>
            <ListingCell column="display_only" className="text-center">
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
        <ListingTable>
            <TableHeader className="sticky top-0 z-20">
                <TableRow>
                    <ListingHead column="sno" className="text-center">
                        {t('S.No.')}
                    </ListingHead>
                    <ListingHead column="tier">{t('Tier')}</ListingHead>
                    {MEDAL_TYPES.map((medal) => (
                        <ListingHead
                            key={medal}
                            column={medal}
                            className="text-center"
                        >
                            <MedalBadge medal={medal} />
                        </ListingHead>
                    ))}
                    <ListingHead column="total" className="text-center">
                        {t('Calculated')}
                    </ListingHead>
                    <ListingHead column="display_only" className="text-center">
                        {t('Display only')}
                    </ListingHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {rows.map((row, index) => (
                    <TableRow
                        key={row.tier.code}
                        className="group/row cursor-pointer"
                        onClick={() => onOpenTier(row.tier.code)}
                    >
                        <SerialCell number={index + 1} />
                        <ListingCell column="tier">
                            <div className="font-medium">{row.tier.label}</div>
                            <div className="text-xs text-muted-foreground">
                                {row.tier.code}
                            </div>
                        </ListingCell>
                        <CountCells counts={row} />
                    </TableRow>
                ))}
                {rows.length > 1 && (
                    <TableRow className="group/row border-t-2 bg-muted/40 font-bold">
                        <ListingCell column="sno" />
                        <ListingCell column="tier">{t('Total')}</ListingCell>
                        <CountCells counts={tallyTotals(rows)} isTotal />
                    </TableRow>
                )}
            </TableBody>
        </ListingTable>
    );
}
