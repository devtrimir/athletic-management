import { usePage } from '@inertiajs/react';
import { Fragment } from 'react';
import { ListingTable } from '@/components/data-table/listing-layout';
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
    { heading: 'Medal', width: 92 },
    { heading: 'Athlete', width: undefined },
    { heading: 'Rank', width: '9%' },
    { heading: 'Posting', width: '11%' },
    { heading: 'Sport', width: '10%' },
    { heading: 'Event / Weight', width: '17%' },
    { heading: 'Tournament', width: '19%' },
    { heading: 'Session', width: 88 },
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
        <ListingTable minWidth={1300}>
            <colgroup>
                <col style={{ width: 44 }} />
                {COLUMNS.map(({ heading, width }) => (
                    <col key={heading} style={{ width }} />
                ))}
            </colgroup>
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
