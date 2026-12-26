import { usePage } from '@inertiajs/react';
import { ListingTable } from '@/components/data-table/listing-table';
import {
    ListingCell,
    listingHeadCellClass,
} from '@/components/data-table/table-primitives';
import { MemberPhotoPreview } from '@/components/members/member-photo-preview';
import { MedalBadge } from '@/components/shared/medal-badge';
import {
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import type { RankOption } from '@/lib/ranks';
import { resolveRankLabel } from '@/lib/ranks';
import { cn } from '@/lib/utils';
import type { AchievementRow } from './types';

const COLUMNS = [
    { heading: 'S.No.' },
    { heading: 'Photo' },
    { heading: 'Member' },
    { heading: 'PNO / Rank' },
    { heading: 'Medal' },
    { heading: 'Tournament' },
    { heading: 'Tier / Sport' },
    { heading: 'Event' },
    { heading: 'Session' },
];

export function AchievementsTable({
    rows,
    firstSerial,
    ranks,
    onOpen,
}: {
    rows: AchievementRow[];
    firstSerial: number;
    ranks: RankOption[];
    onOpen: (row: AchievementRow) => void;
}) {
    const { t } = useTranslation();

    return (
        <ListingTable>
            <TableHeader className="sticky top-0 z-10">
                <TableRow className="hover:bg-transparent">
                    {COLUMNS.map(({ heading }) => (
                        <TableHead
                            key={heading}
                            className={cn(listingHeadCellClass, 'bg-muted/50')}
                        >
                            {t(heading)}
                        </TableHead>
                    ))}
                </TableRow>
            </TableHeader>
            <TableBody>
                {rows.length === 0 && (
                    <TableRow>
                        <TableCell
                            colSpan={COLUMNS.length}
                            className="h-24 text-center text-muted-foreground"
                        >
                            {t('No results.')}
                        </TableCell>
                    </TableRow>
                )}
                {rows.map((row, index) => (
                    <AchievementTableRow
                        key={`${row.member.id}-${row.tournament.id}-${row.event.id}-${index}`}
                        row={row}
                        number={firstSerial + index}
                        ranks={ranks}
                        onOpen={() => onOpen(row)}
                    />
                ))}
            </TableBody>
        </ListingTable>
    );
}

function AchievementTableRow({
    row: { member, tournament, event, session, medal_type: medal },
    number,
    ranks,
    onOpen,
}: {
    row: AchievementRow;
    number: number;
    ranks: RankOption[];
    onOpen: () => void;
}) {
    const { locale } = usePage().props;
    const rank = resolveRankLabel(member.rank, ranks, locale);

    return (
        <TableRow className="cursor-pointer" onClick={onOpen}>
            <ListingCell>{number}</ListingCell>
            <ListingCell>
                <div className="flex justify-center">
                    <MemberPhotoPreview
                        photoPath={member.photo_path}
                        name={member.full_name}
                    />
                </div>
            </ListingCell>
            <ListingCell className="font-medium">
                {member.full_name}
            </ListingCell>
            <ListingCell className="text-muted-foreground">
                {[member.pno, rank].filter(Boolean).join(' / ')}
            </ListingCell>
            <ListingCell>
                <MedalBadge medal={medal} />
            </ListingCell>
            <ListingCell>{tournament.name}</ListingCell>
            <ListingCell className="text-muted-foreground">
                {[tournament.tier_label, tournament.sport_name]
                    .filter(Boolean)
                    .join(' / ')}
            </ListingCell>
            <ListingCell>{event.name}</ListingCell>
            <ListingCell className="text-muted-foreground">
                {session.name}
            </ListingCell>
        </TableRow>
    );
}
