import { Head, Link, router } from '@inertiajs/react';
import { Download, Eye, Plus, Printer } from 'lucide-react';
import { useEffect, useState } from 'react';

import {
    OptionFilterPill,
    namedOptions,
} from '@/components/data-table/filter-pill';
import {
    ListingLayout,
    ListingTable,
} from '@/components/data-table/listing-layout';
import {
    SelectionHeaderCheckbox,
    SelectionRowCheckbox,
    listingCellClass,
    listingHeadCellClass,
    stickyLeftBodyCellClass,
    stickyLeftHeadCellClass,
    stickyRightBodyCellClass,
    stickyRightHeadCellClass,
} from '@/components/data-table/table-primitives';
import { ListingPagination } from '@/components/listing-pagination';
import { MemberAvatar } from '@/components/members/member-table-cells';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useAuthorization } from '@/hooks/use-authorization';
import {
    openPrintView,
    useDebouncedSearch,
    useListingFilters,
} from '@/hooks/use-listing-filters';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';

type ExternalCoach = {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    photo_path: string | null;
    sports: { id: number; name: string }[];
    training_venues: { id: number; name: string }[];
    status: string;
    experience_years: number | null;
    active_coached_players_count: number;
};

type Props = {
    externalCoaches: {
        data: ExternalCoach[];
        links: { url: string | null; label: string; active: boolean }[];
        current_page: number;
        last_page: number;
        total: number;
        from: number | null;
        to: number | null;
    };
    filters: {
        q?: string | null;
        status?: string | null;
        sport_id?: string | null;
        training_venue_id?: string | null;
    };
    statuses: string[];
    sports: Named;
    trainingVenues: Named;
    perPage: number;
};

const INDEX_PATH = '/external-coaches';

type Named = { id: number; name: string }[];

function joinNames(items: Named): string {
    return items.map((item) => item.name).join(', ');
}

/** First two names plus a "+N" badge; full list on hover. */
function NameList({ items }: { items: Named }) {
    if (items.length === 0) {
        return <>-</>;
    }

    return (
        <span
            className="flex min-w-0 items-center gap-1"
            title={joinNames(items)}
        >
            <span className="truncate">{joinNames(items.slice(0, 2))}</span>
            {items.length > 2 && (
                <Badge
                    variant="outline"
                    className="shrink-0 px-1.5 py-0 text-[10px]"
                >
                    +{items.length - 2}
                </Badge>
            )}
        </span>
    );
}

function escapeCsvCell(value: string | number | null): string {
    const text = String(value ?? '').replaceAll('"', '""');

    return `"${text}"`;
}

export default function ExternalCoachesIndex({
    externalCoaches,
    filters,
    statuses,
    sports,
    trainingVenues,
    perPage,
}: Props) {
    const { t } = useTranslation();
    const { can } = useAuthorization();
    const canCreateExternalCoach = can('external-coaches.create');
    const canExportExternalCoaches = can('coaches.export');
    const canPrintExternalCoaches = can('coaches.print');
    const { apply, clear } = useListingFilters(INDEX_PATH, {
        per_page: String(perPage),
    });
    const applyFilters = (patch: Partial<Props['filters']>) =>
        apply(filters, patch);
    const [search, setSearch] = useDebouncedSearch(filters.q, (q) =>
        applyFilters({ q }),
    );
    const [selectedCoachIds, setSelectedCoachIds] = useState<number[]>([]);
    const hasFilters =
        Boolean(filters.q) ||
        Boolean(filters.status) ||
        Boolean(filters.sport_id) ||
        Boolean(filters.training_venue_id);
    const currentPageCoachIds = externalCoaches.data.map((coach) => coach.id);
    const selectedOnCurrentPage = currentPageCoachIds.filter((id) =>
        selectedCoachIds.includes(id),
    );
    const hasRows = currentPageCoachIds.length > 0;
    const allCurrentPageSelected =
        hasRows && selectedOnCurrentPage.length === currentPageCoachIds.length;
    const someCurrentPageSelected = selectedOnCurrentPage.length > 0;

    useEffect(() => {
        // Clear cross-page selections whenever the listing context changes.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSelectedCoachIds([]);
    }, [
        externalCoaches.current_page,
        filters.q,
        filters.status,
        filters.sport_id,
        filters.training_venue_id,
        perPage,
    ]);

    function toggleCoachSelection(coachId: number) {
        setSelectedCoachIds((current) =>
            current.includes(coachId)
                ? current.filter((id) => id !== coachId)
                : [...current, coachId],
        );
    }

    function toggleCurrentPageSelection() {
        setSelectedCoachIds((current) => {
            if (allCurrentPageSelected) {
                return current.filter(
                    (id) => !currentPageCoachIds.includes(id),
                );
            }

            return Array.from(new Set([...current, ...currentPageCoachIds]));
        });
    }

    function selectedOrVisibleCoaches(): ExternalCoach[] {
        if (selectedCoachIds.length === 0) {
            return externalCoaches.data;
        }

        return externalCoaches.data.filter((coach) =>
            selectedCoachIds.includes(coach.id),
        );
    }

    function rowNumber(coach: ExternalCoach): number | string {
        const index = externalCoaches.data.findIndex(
            (currentCoach) => currentCoach.id === coach.id,
        );

        return index === -1 ? '-' : (externalCoaches.from ?? 1) + index;
    }

    function exportCsv() {
        const headers = [
            t('S.No.'),
            t('Name'),
            t('Email'),
            t('Phone'),
            t('Sports'),
            t('Training venues'),
            t('Experience'),
            t('Active players'),
            t('Status'),
        ];

        const rows = selectedOrVisibleCoaches().map((coach) => [
            rowNumber(coach),
            coach.name,
            coach.email,
            coach.phone ?? '-',
            joinNames(coach.sports) || '-',
            joinNames(coach.training_venues) || '-',
            coach.experience_years ?? '-',
            coach.active_coached_players_count,
            t(coach.status),
        ]);

        const csv = [
            headers.join(','),
            ...rows.map((row) => row.map(escapeCsvCell).join(',')),
        ].join('\n');

        const blob = new Blob([`\uFEFF${csv}`], {
            type: 'text/csv;charset=utf-8;',
        });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');

        anchor.href = url;
        anchor.download = `external-coaches-${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);
    }

    return (
        <>
            <Head title={t('External coaches')} />

            <ListingLayout
                title={t('External coaches')}
                description={t('Manage external coaches and portal access.')}
                search={{
                    value: search,
                    onChange: setSearch,
                    placeholder: t('Search name, email, or phone'),
                }}
                actions={
                    <>
                        {canPrintExternalCoaches ? (
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                    openPrintView(
                                        INDEX_PATH,
                                        filters,
                                        selectedCoachIds,
                                    )
                                }
                            >
                                <Printer className="mr-1.5 h-4 w-4" />
                                {t('Print')}
                            </Button>
                        ) : null}
                        {canExportExternalCoaches ? (
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={exportCsv}
                            >
                                <Download className="mr-1.5 h-4 w-4" />
                                {selectedCoachIds.length > 0
                                    ? `${t('Export CSV')} (${selectedCoachIds.length})`
                                    : t('Export CSV')}
                            </Button>
                        ) : null}
                        {canCreateExternalCoach ? (
                            <Button asChild size="sm">
                                <Link href="/external-coaches/create">
                                    <Plus className="mr-1.5 h-4 w-4" />
                                    {t('Create external coach')}
                                </Link>
                            </Button>
                        ) : null}
                    </>
                }
                filters={[
                    <OptionFilterPill
                        key="status"
                        label={t('Status')}
                        options={statuses.map((option) => ({
                            value: option,
                            label: t(option),
                        }))}
                        value={filters.status}
                        onChange={(value) => applyFilters({ status: value })}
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
                        key="training_venue_id"
                        label={t('Training venue')}
                        options={namedOptions(trainingVenues)}
                        value={filters.training_venue_id}
                        onChange={(value) =>
                            applyFilters({ training_venue_id: value })
                        }
                        searchPlaceholder={t('Search venues…')}
                    />,
                ]}
                hasFilters={hasFilters}
                onClearFilters={clear}
                resultCount={externalCoaches.total}
                footer={
                    <ListingPagination
                        paginator={externalCoaches}
                        itemLabel={t('external coaches')}
                        rowsPerPage={perPage}
                        className="shrink-0 shadow-sm"
                    />
                }
            >
                <ListingTable minWidth={1400}>
                    <colgroup>
                        <col className="w-9" />
                        <col className="w-11" />
                        <col className="w-[52px]" />
                        <col className="w-[220px]" />
                        <col className="w-[260px]" />
                        <col className="w-[140px]" />
                        <col className="w-[200px]" />
                        <col className="w-[240px]" />
                        <col className="w-[100px]" />
                        <col className="w-[120px]" />
                        <col />
                        <col className="w-[80px]" />
                    </colgroup>
                    <TableHeader className="sticky top-0 z-20">
                        <TableRow className="hover:bg-transparent">
                            <TableHead
                                style={{ left: 0 }}
                                className={cn(
                                    listingHeadCellClass,
                                    stickyLeftHeadCellClass,
                                )}
                            >
                                <SelectionHeaderCheckbox
                                    checked={allCurrentPageSelected}
                                    indeterminate={
                                        !allCurrentPageSelected &&
                                        someCurrentPageSelected
                                    }
                                    onCheckedChange={toggleCurrentPageSelection}
                                    label={t(
                                        'Select all external coaches on this page',
                                    )}
                                />
                            </TableHead>
                            <TableHead
                                style={{ left: 36 }}
                                className={cn(
                                    listingHeadCellClass,
                                    stickyLeftHeadCellClass,
                                    'text-center',
                                )}
                            >
                                {t('S.No.')}
                            </TableHead>
                            <TableHead
                                style={{ left: 80 }}
                                className={cn(
                                    listingHeadCellClass,
                                    stickyLeftHeadCellClass,
                                )}
                            >
                                {t('Photo')}
                            </TableHead>
                            <TableHead
                                style={{ left: 132 }}
                                className={cn(
                                    listingHeadCellClass,
                                    stickyLeftHeadCellClass,
                                )}
                            >
                                {t('Coach')}
                            </TableHead>
                            <TableHead className={listingHeadCellClass}>
                                {t('Email')}
                            </TableHead>
                            <TableHead className={listingHeadCellClass}>
                                {t('Phone')}
                            </TableHead>
                            <TableHead className={listingHeadCellClass}>
                                {t('Sports')}
                            </TableHead>
                            <TableHead className={listingHeadCellClass}>
                                {t('Training venues')}
                            </TableHead>
                            <TableHead className={listingHeadCellClass}>
                                {t('Experience')}
                            </TableHead>
                            <TableHead className={listingHeadCellClass}>
                                {t('Active players')}
                            </TableHead>
                            <TableHead className={listingHeadCellClass}>
                                {t('Status')}
                            </TableHead>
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
                        {externalCoaches.data.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={12}
                                    className="py-12 text-center text-muted-foreground"
                                >
                                    {hasFilters
                                        ? t(
                                              'No external coaches match your filters.',
                                          )
                                        : t('No external coaches found.')}
                                </TableCell>
                            </TableRow>
                        ) : (
                            externalCoaches.data.map((coach, index) => (
                                <TableRow
                                    key={coach.id}
                                    data-state={
                                        selectedCoachIds.includes(coach.id)
                                            ? 'selected'
                                            : undefined
                                    }
                                    className="cursor-pointer hover:bg-muted/30 data-[state=selected]:bg-primary/5"
                                    onClick={() =>
                                        router.visit(
                                            `/external-coaches/${coach.id}`,
                                        )
                                    }
                                >
                                    <TableCell
                                        style={{ left: 0 }}
                                        className={cn(
                                            listingCellClass,
                                            stickyLeftBodyCellClass,
                                        )}
                                    >
                                        <SelectionRowCheckbox
                                            checked={selectedCoachIds.includes(
                                                coach.id,
                                            )}
                                            onCheckedChange={() =>
                                                toggleCoachSelection(coach.id)
                                            }
                                            label={`${t('Select external coach')} ${coach.name}`}
                                        />
                                    </TableCell>
                                    <TableCell
                                        style={{ left: 36 }}
                                        className={cn(
                                            listingCellClass,
                                            stickyLeftBodyCellClass,
                                            'text-center font-mono text-muted-foreground tabular-nums',
                                        )}
                                    >
                                        {(externalCoaches.from ?? 1) + index}
                                    </TableCell>
                                    <TableCell
                                        style={{ left: 80 }}
                                        className={cn(
                                            listingCellClass,
                                            stickyLeftBodyCellClass,
                                        )}
                                    >
                                        <MemberAvatar
                                            photoPath={coach.photo_path}
                                            name={coach.name}
                                        />
                                    </TableCell>
                                    <TableCell
                                        style={{ left: 132 }}
                                        className={cn(
                                            listingCellClass,
                                            stickyLeftBodyCellClass,
                                        )}
                                    >
                                        <span className="block truncate font-medium">
                                            {coach.name}
                                        </span>
                                    </TableCell>
                                    <TableCell className={listingCellClass}>
                                        <span className="block truncate">
                                            {coach.email}
                                        </span>
                                    </TableCell>
                                    <TableCell className={listingCellClass}>
                                        {coach.phone ?? '-'}
                                    </TableCell>
                                    <TableCell className={listingCellClass}>
                                        <NameList items={coach.sports} />
                                    </TableCell>
                                    <TableCell className={listingCellClass}>
                                        <NameList
                                            items={coach.training_venues}
                                        />
                                    </TableCell>
                                    <TableCell
                                        className={cn(
                                            listingCellClass,
                                            'tabular-nums',
                                        )}
                                    >
                                        {coach.experience_years ?? '-'}
                                    </TableCell>
                                    <TableCell
                                        className={cn(
                                            listingCellClass,
                                            'tabular-nums',
                                        )}
                                    >
                                        {coach.active_coached_players_count}
                                    </TableCell>
                                    <TableCell className={listingCellClass}>
                                        <Badge
                                            variant="outline"
                                            className="px-1.5 py-0 text-[10px]"
                                        >
                                            {t(coach.status)}
                                        </Badge>
                                    </TableCell>
                                    <TableCell
                                        className={cn(
                                            listingCellClass,
                                            stickyRightBodyCellClass,
                                        )}
                                    >
                                        <div className="flex items-center justify-end gap-0.5">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                title={t('View')}
                                                asChild
                                                onClick={(event) =>
                                                    event.stopPropagation()
                                                }
                                            >
                                                <Link
                                                    href={`/external-coaches/${coach.id}`}
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </Link>
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </ListingTable>
            </ListingLayout>
        </>
    );
}
