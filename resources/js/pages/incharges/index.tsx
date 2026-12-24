import { Head, Link } from '@inertiajs/react';
import { Edit, Eye, Plus } from 'lucide-react';
import InchargeController from '@/actions/App/Http/Controllers/InchargeController';
import {
    OptionFilterPill,
    namedOptions,
} from '@/components/data-table/filter-pill';
import {
    ListingLayout,
    ListingTable,
} from '@/components/data-table/listing-layout';
import {
    listingCellClass,
    listingHeadCellClass,
    stickyLeftBodyCellClass,
    stickyLeftHeadCellClass,
    stickyRightBodyCellClass,
    stickyRightHeadCellClass,
} from '@/components/data-table/table-primitives';
import { ListingPagination } from '@/components/listing-pagination';
import type { PaginatedListing } from '@/components/listing-pagination';
import { Button } from '@/components/ui/button';
import {
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    useDebouncedSearch,
    useListingFilters,
} from '@/hooks/use-listing-filters';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { cn } from '@/lib/utils';

type RankOption = {
    code: string;
    name: string;
    short_name: string | null;
};

type Incharge = {
    id: number;
    full_name: string;
    pno: string;
    rank: string | null;
    current_team_assignments: {
        team: {
            id: number;
            name: string;
            location_type: 'unit' | 'district' | null;
            location_label: string | null;
            session?: {
                id: number;
                name: string;
            } | null;
        } | null;
        assigned_at: string | null;
    }[];
};

type PaginatedIncharges = PaginatedListing & { data: Incharge[] };

type TeamAssignment = Incharge['current_team_assignments'][number];

type Filters = {
    q?: string;
    rank?: string;
    sport_id?: string;
    session_id?: string;
    assignment?: string;
    is_active?: string;
};

type NamedItem = { id: number; name: string };

function rankLabel(
    rankCode: string | null | undefined,
    ranks: RankOption[],
): string {
    if (!rankCode) {
        return '';
    }

    const rank = ranks.find((option) => option.code === rankCode);

    return rank?.name ?? rankCode;
}

/** Left offsets (px) of the pinned S.No / PNO / Rank / Name columns. */
const STICKY_LEFT = { sno: 0, pno: 44, rank: 154, name: 274 };

export default function InchargesIndex({
    incharges,
    filters,
    ranks = [],
    usedRanks,
    sports,
    sessions,
    perPage,
}: {
    incharges: PaginatedIncharges;
    filters: Filters;
    ranks?: RankOption[];
    /** Ranks held by at least one prabhari: a master code or free text. */
    usedRanks: string[];
    sports: NamedItem[];
    sessions: NamedItem[];
    perPage: number;
}) {
    const { t } = useTranslation();
    const { apply, clear } = useListingFilters(InchargeController.index.url(), {
        per_page: String(perPage),
    });
    const applyFilters = (patch: Partial<Filters>) => apply(filters, patch);
    const [search, setSearch] = useDebouncedSearch(filters.q, (q) =>
        applyFilters({ q }),
    );

    const hasFilters = Boolean(
        filters.q ||
        filters.rank ||
        filters.sport_id ||
        filters.session_id ||
        filters.assignment,
    );

    const stickyHeads = [
        { label: t('S. No.'), left: STICKY_LEFT.sno },
        { label: t('PNO'), left: STICKY_LEFT.pno },
        { label: t('Rank'), left: STICKY_LEFT.rank },
        { label: t('Name'), left: STICKY_LEFT.name },
    ];
    const teamHeads = [
        t('S. No.'),
        t('Team'),
        t('Session'),
        t('Location'),
        t('Assigned at'),
    ];

    return (
        <>
            <Head title={t('Team Prabhari')} />

            <ListingLayout
                title={t('Team Prabhari')}
                description={t('Manage team prabhari and their assignments.')}
                search={{
                    value: search,
                    onChange: setSearch,
                    placeholder: t(
                        'Search team prabhari by name, PNO, or rank',
                    ),
                }}
                actions={
                    <Button asChild size="sm">
                        <Link href={InchargeController.create.url()}>
                            <Plus className="mr-1.5 h-4 w-4" />
                            {t('Add team prabhari')}
                        </Link>
                    </Button>
                }
                filters={[
                    <OptionFilterPill
                        key="rank"
                        label={t('Rank')}
                        options={usedRanks.map((rank) => ({
                            value: rank,
                            label: rankLabel(rank, ranks),
                        }))}
                        value={filters.rank}
                        onChange={(value) => applyFilters({ rank: value })}
                    />,
                    <OptionFilterPill
                        key="sport_id"
                        label={t('Sport')}
                        options={namedOptions(sports)}
                        value={filters.sport_id}
                        onChange={(value) => applyFilters({ sport_id: value })}
                        searchPlaceholder={t('Search sports…')}
                    />,
                    <OptionFilterPill
                        key="session_id"
                        label={t('Session')}
                        options={namedOptions(sessions)}
                        value={filters.session_id}
                        onChange={(value) =>
                            applyFilters({ session_id: value })
                        }
                    />,
                    <OptionFilterPill
                        key="assignment"
                        label={t('Assignment')}
                        options={[
                            { value: 'assigned', label: t('Assigned') },
                            { value: 'unassigned', label: t('Not assigned') },
                        ]}
                        value={filters.assignment}
                        onChange={(value) =>
                            applyFilters({ assignment: value })
                        }
                    />,
                ]}
                hasFilters={hasFilters}
                onClearFilters={clear}
                resultCount={incharges.total}
                footer={
                    <ListingPagination
                        paginator={incharges}
                        itemLabel={t('team prabhari')}
                        rowsPerPage={perPage}
                        className="shrink-0 shadow-sm"
                    />
                }
            >
                <ListingTable minWidth={1200}>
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
                    <TableHeader className="sticky top-0 z-20">
                        <TableRow className="hover:bg-transparent">
                            {stickyHeads.map((head) => (
                                <TableHead
                                    key={head.left}
                                    style={{ left: head.left }}
                                    className={cn(
                                        listingHeadCellClass,
                                        stickyLeftHeadCellClass,
                                    )}
                                >
                                    {head.label}
                                </TableHead>
                            ))}
                            {teamHeads.map((label) => (
                                <TableHead
                                    key={label}
                                    className={listingHeadCellClass}
                                >
                                    {label}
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
            </ListingLayout>
        </>
    );
}

/**
 * One table row per current team. The prabhari's own cells and actions span all
 * of those rows, so every column stays aligned with the header.
 */
function InchargeRows({
    incharge,
    serialNumber,
    rank,
}: {
    incharge: Incharge;
    serialNumber: number;
    rank: string;
}) {
    const { t } = useTranslation();
    const assignments = incharge.current_team_assignments ?? [];
    const rowSpan = Math.max(assignments.length, 1);
    const showUrl = InchargeController.show.url(incharge.id);
    const stickyCellClass = cn(listingCellClass, stickyLeftBodyCellClass);

    const identityCells = (
        <>
            <TableCell
                rowSpan={rowSpan}
                style={{ left: STICKY_LEFT.sno }}
                className={cn(
                    stickyCellClass,
                    'text-center font-mono text-muted-foreground tabular-nums',
                )}
            >
                {serialNumber}
            </TableCell>
            <TableCell
                rowSpan={rowSpan}
                style={{ left: STICKY_LEFT.pno }}
                className={stickyCellClass}
            >
                <a
                    href={showUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                >
                    {incharge.pno}
                </a>
            </TableCell>
            <TableCell
                rowSpan={rowSpan}
                style={{ left: STICKY_LEFT.rank }}
                className={stickyCellClass}
            >
                {rank}
            </TableCell>
            <TableCell
                rowSpan={rowSpan}
                style={{ left: STICKY_LEFT.name }}
                className={stickyCellClass}
            >
                <a
                    href={showUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium hover:underline"
                >
                    {incharge.full_name}
                </a>
            </TableCell>
        </>
    );
    const actionsCell = (
        <TableCell
            rowSpan={rowSpan}
            className={cn(listingCellClass, stickyRightBodyCellClass)}
        >
            <div className="flex items-center justify-end gap-0.5">
                <Button
                    asChild
                    size="icon"
                    variant="ghost"
                    title={t('View team prabhari')}
                    aria-label={t('View team prabhari')}
                >
                    <Link href={showUrl}>
                        <Eye className="h-4 w-4" />
                    </Link>
                </Button>
                <Button
                    asChild
                    size="icon"
                    variant="ghost"
                    title={t('Edit team prabhari')}
                    aria-label={t('Edit team prabhari')}
                >
                    <Link href={InchargeController.edit.url(incharge.id)}>
                        <Edit className="h-4 w-4" />
                    </Link>
                </Button>
            </div>
        </TableCell>
    );

    if (assignments.length === 0) {
        return (
            <TableRow className="hover:bg-muted/30">
                {identityCells}
                <TableCell
                    colSpan={5}
                    className={cn(listingCellClass, 'text-muted-foreground')}
                >
                    {t('Not assigned')}
                </TableCell>
                {actionsCell}
            </TableRow>
        );
    }

    return assignments.map((assignment, index) => (
        <TableRow key={index} className="hover:bg-muted/30">
            {index === 0 && identityCells}
            <TeamCells assignment={assignment} position={index + 1} />
            {index === 0 && actionsCell}
        </TableRow>
    ));
}

function TeamCells({
    assignment,
    position,
}: {
    assignment: TeamAssignment;
    position: number;
}) {
    const { t } = useTranslation();

    return (
        <>
            <TableCell
                className={cn(
                    listingCellClass,
                    'text-center text-muted-foreground tabular-nums',
                )}
            >
                {position}
            </TableCell>
            <TableCell className={listingCellClass}>
                {assignment.team?.name}
            </TableCell>
            <TableCell className={listingCellClass}>
                {assignment.team?.session?.name}
            </TableCell>
            <TableCell className={listingCellClass}>
                {assignment.team?.location_label}
            </TableCell>
            <TableCell className={listingCellClass}>
                {formatDate(assignment.assigned_at) || t('Not assigned')}
            </TableCell>
        </>
    );
}

InchargesIndex.layout = {
    breadcrumbs: [
        { title: 'Team Prabhari', href: InchargeController.index.url() },
    ],
};
