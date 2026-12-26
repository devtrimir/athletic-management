import { usePage } from '@inertiajs/react';
import { Fragment } from 'react';
import { ListingTable } from '@/components/data-table/listing-table';
import {
    ListingCell,
    SerialHead,
    listingHeadCellClass,
} from '@/components/data-table/table-primitives';
import {
    TableBody,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import type { RankOption } from '@/lib/ranks';
import type { MedalRow } from '../types';
import { MedalGroupRows } from './medal-group-rows';
import { groupMedals } from './medal-groups';

const COLUMNS = [
    { heading: 'Medal' },
    { heading: 'Athlete' },
    { heading: 'Rank' },
    { heading: 'Posting' },
    { heading: 'Sport' },
    { heading: 'Event / Weight' },
    { heading: 'Tournament' },
    { heading: 'Session' },
];

export function DetailsTable({
    rows,
    firstSerial,
    ranks,
    onOpen,
}: {
    rows: MedalRow[];
    firstSerial: number;
    ranks: RankOption[];
    onOpen: (row: MedalRow) => void;
}) {
    const { t } = useTranslation();
    const { locale = 'en' } = usePage().props as { locale?: string };
    const groups = groupMedals(rows, firstSerial, t('Other'));

    return (
        <ListingTable>
            <TableHeader className="sticky top-0 z-20">
                <TableRow>
                    <SerialHead />
                    {COLUMNS.map(({ heading }) => (
                        <TableHead
                            key={heading}
                            className={listingHeadCellClass}
                        >
                            {t(heading)}
                        </TableHead>
                    ))}
                </TableRow>
            </TableHeader>
            <TableBody>
                {groups.map((group) => (
                    <Fragment key={group.serial}>
                        {group.tierHeading !== null && (
                            <TableRow className="bg-muted/60">
                                <ListingCell
                                    colSpan={COLUMNS.length + 1}
                                    className="py-2 text-center text-xs font-bold tracking-wide text-foreground uppercase"
                                >
                                    {group.tierHeading}
                                </ListingCell>
                            </TableRow>
                        )}
                        <MedalGroupRows
                            group={group}
                            ranks={ranks}
                            locale={locale}
                            onOpen={onOpen}
                        />
                    </Fragment>
                ))}
            </TableBody>
        </ListingTable>
    );
}
