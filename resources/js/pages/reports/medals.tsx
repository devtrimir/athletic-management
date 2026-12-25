import { Head, setLayoutProps, useHttp, usePage } from '@inertiajs/react';
import { Download, Printer } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import MedalsDetailController from '@/actions/App/Http/Controllers/Api/V1/MedalsDetailController';
import MedalsPivotController from '@/actions/App/Http/Controllers/Api/V1/MedalsPivotController';
import MedalsExportController from '@/actions/App/Http/Controllers/MedalsExportController';
import {
    ListingLayout,
    ListingTable,
} from '@/components/data-table/listing-layout';
import { ListingTabs } from '@/components/data-table/listing-tabs';
import {
    ListingCell,
    SerialCell,
    SerialHead,
    listingHeadCellClass,
} from '@/components/data-table/table-primitives';
import { ListingPagination } from '@/components/listing-pagination';
import type { PaginationLink } from '@/components/listing-pagination';
import { ActiveFilters } from '@/components/reports/medals/filters/active-filters';
import { AdvancedFilters } from '@/components/reports/medals/filters/advanced-filters';
import { reportUrl } from '@/components/reports/medals/filters/medal-query';
import type { MedalFilterLists } from '@/components/reports/medals/filters/types';
import { useMedalFilterOptions } from '@/components/reports/medals/filters/use-medal-filter-options';
import { useMedalFilterPills } from '@/components/reports/medals/filters/use-medal-filter-pills';
import { useMedalFilters } from '@/components/reports/medals/filters/use-medal-filters';
import { MedalBadge } from '@/components/reports/medals/medal-badge';
import { MedalDetailDialog } from '@/components/reports/medals/medal-detail-dialog';
import type { MedalRow } from '@/components/reports/medals/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
    TableBody,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { MEDAL_TYPES } from '@/lib/medals';
import { resolveRankLabel } from '@/lib/ranks';
import { cn } from '@/lib/utils';

// ── Types ─────────────────────────────────────────────────────────────────────

type PivotRow = {
    tier: { code: string; label: string; weight: number };
    GOLD: number;
    SILVER: number;
    BRONZE: number;
    MERIT: number;
    display_only: number;
};

type PivotResponse = {
    data: PivotRow[];
    filters: Record<string, unknown>;
    group_by: 'tier' | 'team';
};

type MedalCounts = {
    GOLD: number;
    SILVER: number;
    BRONZE: number;
    MERIT: number;
};

type DetailResponse = {
    data: MedalRow[];
    current_page: number;
    last_page: number;
    total: number;
    per_page: number;
    links: PaginationLink[];
    from: number | null;
    to: number | null;
    medal_counts: MedalCounts;
    medal_total: number;
};

const isTierPivotRow = (row: PivotRow): row is PivotRow => 'tier' in row;

function isTeamEventMedal(row: MedalRow): boolean {
    return row.event.event_type === 'team';
}

function teamEventGroupKey(row: MedalRow): string {
    return [
        row.tournament.id,
        row.event.id,
        row.medal_type,
        row.position ?? '',
    ].join(':');
}

function CountCell({
    value,
    strong = false,
}: {
    value: number;
    strong?: boolean;
}) {
    return (
        <span
            className={[
                'inline-flex min-w-8 justify-center rounded-md px-2 py-1 font-mono text-sm tabular-nums',
                strong
                    ? 'bg-foreground font-bold text-background'
                    : value > 0
                      ? 'bg-muted font-semibold text-foreground'
                      : 'text-muted-foreground',
            ].join(' ')}
        >
            {value}
        </span>
    );
}

function DisplayOnlyCell({ value }: { value: number }) {
    return (
        <span
            className={[
                'inline-flex min-w-8 justify-center rounded-md border px-2 py-1 font-mono text-sm tabular-nums',
                value > 0
                    ? 'border-amber-200 bg-amber-50 text-amber-800'
                    : 'border-transparent text-muted-foreground',
            ].join(' ')}
        >
            {value}
        </span>
    );
}

function TableSkeleton() {
    return (
        <div className="space-y-2 rounded-xl border bg-card p-4">
            {[1, 2, 3, 4, 5].map((row) => (
                <Skeleton key={row} className="h-10 w-full" />
            ))}
        </div>
    );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function ReportsMedals({
    initialTab,
    ...lists
}: MedalFilterLists & {
    initialTab?: 'tally' | 'detail';
}) {
    const { t } = useTranslation();
    const { locale = 'en' } = usePage().props as { locale?: string };
    const [tab, setTab] = useState<'tally' | 'detail'>(
        initialTab === 'detail' ? 'detail' : 'tally',
    );
    const pageTitle = tab === 'detail' ? t('Medal Detail') : t('Medal Tally');

    setLayoutProps({
        breadcrumbs: [{ title: t('Reports') }, { title: pageTitle }],
    });

    const medalFilters = useMedalFilters();
    const { filters, memberSearch, buildQuery } = medalFilters;
    const filterOptions = useMedalFilterOptions(lists);
    const filterPills = useMedalFilterPills(medalFilters, filterOptions);

    const [tallyMode, setTallyMode] = useState<'tier' | 'team'>('tier');
    const [perPage, setPerPage] = useState(25);
    const [page, setPage] = useState(1);
    const [advancedOpen, setAdvancedOpen] = useState(false);

    // Pivot (tally)
    const [pivotRows, setPivotRows] = useState<PivotRow[] | null>(null);
    const pivotRequestId = useRef(0);
    const { get: getPivot, processing: pivotLoading } = useHttp<
        Record<string, never>,
        PivotResponse
    >({});

    // Detail
    const [detailData, setDetailData] = useState<DetailResponse | null>(null);
    const { get: getDetail, processing: detailLoading } = useHttp<
        Record<string, never>,
        DetailResponse
    >({});
    const [pivotGrouping, setPivotGrouping] = useState<'tier' | 'team'>('tier');

    // Modals
    const [selectedRow, setSelectedRow] = useState<MedalRow | null>(null);
    const [modalOpen, setModalOpen] = useState(false);

    // Fetch pivot
    useEffect(() => {
        if (tab !== 'tally') {
            return;
        }

        const requestId = ++pivotRequestId.current;

        getPivot(
            MedalsPivotController.url({
                query: buildQuery(
                    tallyMode === 'team' ? { group_by: 'team' } : undefined,
                ),
            }),
            {
                onSuccess: (res) => {
                    if (pivotRequestId.current !== requestId) {
                        return;
                    }

                    const r = res as unknown as PivotResponse;
                    setPivotGrouping(r?.group_by === 'team' ? 'team' : 'tier');
                    setPivotRows(Array.isArray(r?.data) ? r.data : []);
                },
                onError: () => {
                    if (pivotRequestId.current !== requestId) {
                        return;
                    }

                    setPivotGrouping('tier');
                    setPivotRows([]);
                },
            },
        );
    }, [filters, memberSearch, tab, tallyMode, getPivot, buildQuery]);

    // Fetch detail
    useEffect(() => {
        if (tab !== 'detail') {
            return;
        }

        getDetail(
            MedalsDetailController.url({
                query: buildQuery({ per_page: perPage, page }),
            }),
            {
                onSuccess: (res) => {
                    setDetailData(res as unknown as DetailResponse);
                },
                onError: () => setDetailData(null),
            },
        );
    }, [filters, memberSearch, tab, perPage, page, getDetail, buildQuery]);

    // Reset page when filters change
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setPage(1);
    }, [filters, memberSearch, perPage]);

    const printReport = () => {
        window.location.href = reportUrl(
            '/reports/medals/print',
            buildQuery({
                tab,
                ...(tab === 'tally' ? { group_by: tallyMode } : {}),
                page_mode: 'landscape',
                print_sections: tab,
            }),
        );
    };

    const exportReport = () => {
        const showsTeams = tab === 'tally' && tallyMode === 'team';

        window.location.href = reportUrl(
            MedalsExportController.url(),
            buildQuery(showsTeams ? { group_by: 'team' } : {}),
        );
    };

    const grandTotal = pivotRows
        ? pivotRows.reduce(
              (acc, r) => acc + r.GOLD + r.SILVER + r.BRONZE + r.MERIT,
              0,
          )
        : null;
    const displayOnlyTotal = pivotRows
        ? pivotRows.reduce((acc, r) => acc + r.display_only, 0)
        : null;
    const isTeamPivot = tab === 'tally' && pivotGrouping === 'team';
    const tierRows = (pivotRows ?? []).filter(isTierPivotRow);
    const tabQuery = buildQuery();
    const isLoading =
        tab === 'tally'
            ? pivotLoading || pivotRows === null
            : detailLoading || detailData === null;
    const isEmpty =
        tab === 'tally'
            ? pivotRows?.length === 0
            : detailData?.data.length === 0;

    return (
        <>
            <Head title={pageTitle} />

            <ListingLayout
                title={pageTitle}
                description={
                    tab === 'detail'
                        ? t(
                              'Player-level medal records with tournament and event context.',
                          )
                        : t(
                              tallyMode === 'team'
                                  ? 'Only events marked as team events are shown here.'
                                  : 'Tier totals exclude display-only medals.',
                          )
                }
                search={{
                    value: medalFilters.searchDraft,
                    onChange: medalFilters.setSearchDraft,
                    placeholder: t('Search athlete / PNO…'),
                }}
                actions={
                    <>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={printReport}
                        >
                            <Printer className="mr-1.5 size-4" />
                            {t('Print')}
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={exportReport}
                        >
                            <Download className="mr-1.5 size-4" />
                            {t('Export CSV')}
                        </Button>
                    </>
                }
                tabs={
                    <ListingTabs
                        value={tab}
                        preserveState={false}
                        tabs={[
                            {
                                value: 'tally',
                                label: t('Medal Tally'),
                                href: reportUrl('/reports/medals', tabQuery),
                            },
                            {
                                value: 'detail',
                                label: t('Medal Detail'),
                                href: reportUrl(
                                    '/reports/medals/detail',
                                    tabQuery,
                                ),
                            },
                        ]}
                    />
                }
                filters={[
                    ...filterPills,
                    <Button
                        key="advanced"
                        type="button"
                        variant={advancedOpen ? 'secondary' : 'outline'}
                        size="sm"
                        onClick={() => setAdvancedOpen((open) => !open)}
                    >
                        {t('Advanced filters')}
                    </Button>,
                ]}
                hasFilters={medalFilters.hasFilters}
                onClearFilters={medalFilters.clearAll}
                banner={
                    <>
                        {medalFilters.hasFilters && (
                            <ActiveFilters
                                state={medalFilters}
                                options={filterOptions}
                            />
                        )}

                        {advancedOpen && (
                            <AdvancedFilters
                                state={medalFilters}
                                options={filterOptions}
                            />
                        )}

                        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
                            {tab === 'tally' && (
                                <div className="inline-flex h-9 rounded-md border bg-background p-0.5">
                                    {(
                                        [
                                            ['tier', t('By Tier')],
                                            ['team', t('By Team Events')],
                                        ] as const
                                    ).map(([value, label]) => (
                                        <button
                                            key={value}
                                            type="button"
                                            onClick={() => {
                                                setTallyMode(value);

                                                if (value === 'tier') {
                                                    medalFilters.setFilter(
                                                        'event_types',
                                                        [],
                                                    );
                                                }
                                            }}
                                            className={[
                                                'rounded px-3 text-xs font-medium transition-colors',
                                                tallyMode === value
                                                    ? 'bg-primary text-primary-foreground shadow-sm'
                                                    : 'text-muted-foreground hover:text-foreground',
                                            ].join(' ')}
                                        >
                                            {label}
                                        </button>
                                    ))}
                                </div>
                            )}

                            {tab === 'detail' &&
                                detailData !== null &&
                                detailData.medal_total > 0 && (
                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                                        {(
                                            [
                                                {
                                                    type: 'GOLD',
                                                    emoji: '🥇',
                                                    cls: 'text-yellow-600 dark:text-yellow-400',
                                                },
                                                {
                                                    type: 'SILVER',
                                                    emoji: '🥈',
                                                    cls: 'text-slate-500 dark:text-slate-300',
                                                },
                                                {
                                                    type: 'BRONZE',
                                                    emoji: '🥉',
                                                    cls: 'text-orange-600 dark:text-orange-400',
                                                },
                                                {
                                                    type: 'MERIT',
                                                    emoji: '🏅',
                                                    cls: 'text-blue-500 dark:text-blue-400',
                                                },
                                            ] as const
                                        ).map(({ type, emoji, cls }) =>
                                            detailData.medal_counts[type] >
                                            0 ? (
                                                <span
                                                    key={type}
                                                    className={`inline-flex items-center gap-1 font-semibold ${cls}`}
                                                >
                                                    <span>{emoji}</span>
                                                    <span>
                                                        {
                                                            detailData
                                                                .medal_counts[
                                                                type
                                                            ]
                                                        }
                                                    </span>
                                                </span>
                                            ) : null,
                                        )}
                                        <span className="text-muted-foreground">
                                            {t('Total')}:{' '}
                                            <strong className="text-foreground">
                                                {detailData.medal_total}
                                            </strong>
                                        </span>
                                    </div>
                                )}

                            {tab === 'tally' &&
                                pivotRows !== null &&
                                pivotRows.length > 0 && (
                                    <div className="flex items-center gap-3 text-xs">
                                        <span className="text-muted-foreground">
                                            {t('Calculated total')}
                                        </span>
                                        <CountCell
                                            value={grandTotal ?? 0}
                                            strong
                                        />
                                        {displayOnlyTotal !== null &&
                                            displayOnlyTotal > 0 && (
                                                <>
                                                    <span className="text-muted-foreground">
                                                        {t('Display only')}
                                                    </span>
                                                    <DisplayOnlyCell
                                                        value={displayOnlyTotal}
                                                    />
                                                </>
                                            )}
                                    </div>
                                )}
                        </div>
                    </>
                }
                footer={
                    tab === 'detail' ? (
                        detailData && (
                            <ListingPagination
                                paginator={detailData}
                                itemLabel="player rows"
                                rowsPerPage={perPage}
                                onPageChange={setPage}
                                onRowsPerPageChange={setPerPage}
                            />
                        )
                    ) : (
                        <p className="shrink-0 text-xs text-muted-foreground">
                            {t(
                                'Display-only medals are visible for review but excluded from calculated medal totals.',
                            )}
                        </p>
                    )
                }
            >
                {isLoading ? (
                    <TableSkeleton />
                ) : isEmpty ? (
                    <p className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
                        {t('No data.')}
                    </p>
                ) : tab === 'tally' ? (
                    pivotRows && (
                        <ListingTable minWidth={900}>
                            <colgroup>
                                <col style={{ width: 44 }} />
                                <col />
                                {Array.from({ length: 6 }, (_, i) => (
                                    <col key={i} style={{ width: '11%' }} />
                                ))}
                            </colgroup>
                            <TableHeader className="sticky top-0 z-20">
                                <TableRow>
                                    <SerialHead />
                                    <TableHead className={listingHeadCellClass}>
                                        {t('Tier')}
                                    </TableHead>
                                    {MEDAL_TYPES.map((medal) => (
                                        <TableHead
                                            key={medal}
                                            className={cn(
                                                listingHeadCellClass,
                                                'text-center',
                                            )}
                                        >
                                            <MedalBadge type={medal} />
                                        </TableHead>
                                    ))}
                                    <TableHead
                                        className={cn(
                                            listingHeadCellClass,
                                            'text-center',
                                        )}
                                    >
                                        {t('Calculated')}
                                    </TableHead>
                                    <TableHead
                                        className={cn(
                                            listingHeadCellClass,
                                            'text-center',
                                        )}
                                    >
                                        {t('Display only')}
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {tierRows.map((row, index) => {
                                    const total =
                                        row.GOLD +
                                        row.SILVER +
                                        row.BRONZE +
                                        row.MERIT;

                                    return (
                                        <TableRow
                                            key={row.tier.code}
                                            className="cursor-pointer"
                                            onClick={() => {
                                                const tierId = lists.tiers.find(
                                                    (ti) =>
                                                        ti.code ===
                                                        row.tier.code,
                                                )?.id;

                                                medalFilters.update({
                                                    tier_ids: tierId
                                                        ? [String(tierId)]
                                                        : [],
                                                    event_types: isTeamPivot
                                                        ? ['team']
                                                        : [],
                                                });

                                                setTab('detail');
                                            }}
                                        >
                                            <SerialCell number={index + 1} />
                                            <ListingCell>
                                                <div className="font-medium">
                                                    {row.tier.label}
                                                </div>
                                                <div className="text-xs text-muted-foreground">
                                                    {row.tier.code}
                                                </div>
                                            </ListingCell>
                                            <ListingCell className="text-center">
                                                <CountCell value={row.GOLD} />
                                            </ListingCell>
                                            <ListingCell className="text-center">
                                                <CountCell value={row.SILVER} />
                                            </ListingCell>
                                            <ListingCell className="text-center">
                                                <CountCell value={row.BRONZE} />
                                            </ListingCell>
                                            <ListingCell className="text-center">
                                                <CountCell value={row.MERIT} />
                                            </ListingCell>
                                            <ListingCell className="text-center">
                                                <CountCell
                                                    value={total}
                                                    strong={total > 0}
                                                />
                                            </ListingCell>
                                            <ListingCell className="text-center">
                                                <DisplayOnlyCell
                                                    value={row.display_only}
                                                />
                                            </ListingCell>
                                        </TableRow>
                                    );
                                })}
                                {pivotRows.length > 1 && (
                                    <TableRow className="border-t-2 bg-muted/40 font-bold">
                                        <ListingCell />
                                        <ListingCell>{t('Total')}</ListingCell>
                                        <ListingCell className="text-center">
                                            <CountCell
                                                value={pivotRows.reduce(
                                                    (a, r) => a + r.GOLD,
                                                    0,
                                                )}
                                            />
                                        </ListingCell>
                                        <ListingCell className="text-center">
                                            <CountCell
                                                value={pivotRows.reduce(
                                                    (a, r) => a + r.SILVER,
                                                    0,
                                                )}
                                            />
                                        </ListingCell>
                                        <ListingCell className="text-center">
                                            <CountCell
                                                value={pivotRows.reduce(
                                                    (a, r) => a + r.BRONZE,
                                                    0,
                                                )}
                                            />
                                        </ListingCell>
                                        <ListingCell className="text-center">
                                            <CountCell
                                                value={pivotRows.reduce(
                                                    (a, r) => a + r.MERIT,
                                                    0,
                                                )}
                                            />
                                        </ListingCell>
                                        <ListingCell className="text-center">
                                            <CountCell
                                                value={grandTotal ?? 0}
                                                strong
                                            />
                                        </ListingCell>
                                        <ListingCell className="text-center">
                                            <DisplayOnlyCell
                                                value={displayOnlyTotal ?? 0}
                                            />
                                        </ListingCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </ListingTable>
                    )
                ) : (
                    detailData && (
                        <ListingTable minWidth={1300}>
                            <colgroup>
                                <col style={{ width: 44 }} />
                                <col style={{ width: 92 }} />
                                <col />
                                <col style={{ width: '9%' }} />
                                <col style={{ width: '11%' }} />
                                <col style={{ width: '10%' }} />
                                <col style={{ width: '17%' }} />
                                <col style={{ width: '19%' }} />
                                <col style={{ width: 88 }} />
                            </colgroup>
                            <TableHeader className="sticky top-0 z-20">
                                <TableRow>
                                    <SerialHead />
                                    <TableHead className={listingHeadCellClass}>
                                        {t('Medal')}
                                    </TableHead>
                                    <TableHead className={listingHeadCellClass}>
                                        {t('Athlete')}
                                    </TableHead>
                                    <TableHead className={listingHeadCellClass}>
                                        {t('Rank')}
                                    </TableHead>
                                    <TableHead className={listingHeadCellClass}>
                                        {t('Posting')}
                                    </TableHead>
                                    <TableHead className={listingHeadCellClass}>
                                        {t('Sport')}
                                    </TableHead>
                                    <TableHead className={listingHeadCellClass}>
                                        {t('Event / Weight')}
                                    </TableHead>
                                    <TableHead className={listingHeadCellClass}>
                                        {t('Tournament')}
                                    </TableHead>
                                    <TableHead className={listingHeadCellClass}>
                                        {t('Session')}
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {(() => {
                                    let medalSerial =
                                        (detailData.from ?? 1) - 1;
                                    let previousMedalKey = '';
                                    let previousTierLabel = '';

                                    return detailData.data.flatMap(
                                        (row, idx) => {
                                            const rows: React.ReactNode[] = [];
                                            const tierLabel =
                                                row.tournament.tier_label ??
                                                t('Other');
                                            const isTeam =
                                                isTeamEventMedal(row);
                                            const medalKey = isTeam
                                                ? `team:${teamEventGroupKey(row)}`
                                                : `individual:${row.id}:${row.member.id ?? idx}`;
                                            const startsMedal =
                                                medalKey !== previousMedalKey;
                                            const startsTier =
                                                tierLabel !== previousTierLabel;

                                            if (startsTier) {
                                                previousTierLabel = tierLabel;
                                                rows.push(
                                                    <TableRow
                                                        key={`tier-${tierLabel}-${idx}`}
                                                        className="bg-muted/60"
                                                    >
                                                        <ListingCell
                                                            colSpan={9}
                                                            className="py-2 text-center text-xs font-bold tracking-wide text-foreground uppercase"
                                                        >
                                                            {tierLabel}
                                                        </ListingCell>
                                                    </TableRow>,
                                                );
                                            }

                                            if (startsMedal) {
                                                medalSerial++;
                                                previousMedalKey = medalKey;
                                            }

                                            let teamRowSpan = 1;

                                            if (isTeam && startsMedal) {
                                                for (
                                                    let nextIndex = idx + 1;
                                                    nextIndex <
                                                    detailData.data.length;
                                                    nextIndex++
                                                ) {
                                                    const nextRow =
                                                        detailData.data[
                                                            nextIndex
                                                        ];

                                                    if (
                                                        !isTeamEventMedal(
                                                            nextRow,
                                                        ) ||
                                                        `team:${teamEventGroupKey(nextRow)}` !==
                                                            medalKey
                                                    ) {
                                                        break;
                                                    }

                                                    teamRowSpan++;
                                                }
                                            }

                                            rows.push(
                                                <TableRow
                                                    key={`${row.id}-${row.member.id}-${idx}`}
                                                    className={[
                                                        'cursor-pointer',
                                                        isTeam
                                                            ? 'bg-muted/10'
                                                            : '',
                                                    ].join(' ')}
                                                    onClick={() => {
                                                        setSelectedRow(row);
                                                        setModalOpen(true);
                                                    }}
                                                >
                                                    {(!isTeam ||
                                                        startsMedal) && (
                                                        <ListingCell
                                                            rowSpan={
                                                                isTeam
                                                                    ? teamRowSpan
                                                                    : undefined
                                                            }
                                                            className="text-center align-middle font-mono text-xs text-muted-foreground"
                                                        >
                                                            {medalSerial}
                                                        </ListingCell>
                                                    )}
                                                    {(!isTeam ||
                                                        startsMedal) && (
                                                        <ListingCell
                                                            rowSpan={
                                                                isTeam
                                                                    ? teamRowSpan
                                                                    : undefined
                                                            }
                                                            className="align-middle"
                                                        >
                                                            <div className="flex flex-wrap items-center gap-1.5">
                                                                <MedalBadge
                                                                    type={
                                                                        row.medal_type
                                                                    }
                                                                />
                                                            </div>
                                                        </ListingCell>
                                                    )}
                                                    <ListingCell>
                                                        <div className="truncate font-medium">
                                                            {
                                                                row.member
                                                                    .full_name
                                                            }
                                                        </div>
                                                        <div className="mt-0.5 text-xs text-muted-foreground">
                                                            {row.member.pno ??
                                                                '—'}
                                                        </div>
                                                    </ListingCell>
                                                    <ListingCell className="text-sm">
                                                        {row.member.rank
                                                            ? resolveRankLabel(
                                                                  row.member
                                                                      .rank,
                                                                  lists.ranks,
                                                                  locale,
                                                              )
                                                            : '—'}
                                                    </ListingCell>
                                                    <ListingCell className="text-sm">
                                                        {row.member.unit_name ??
                                                            '—'}
                                                    </ListingCell>
                                                    {(!isTeam ||
                                                        startsMedal) && (
                                                        <ListingCell
                                                            rowSpan={
                                                                isTeam
                                                                    ? teamRowSpan
                                                                    : undefined
                                                            }
                                                            className="align-middle"
                                                        >
                                                            <div className="truncate text-sm font-medium">
                                                                {row.sport.name}
                                                            </div>
                                                        </ListingCell>
                                                    )}
                                                    {(!isTeam ||
                                                        startsMedal) && (
                                                        <ListingCell
                                                            rowSpan={
                                                                isTeam
                                                                    ? teamRowSpan
                                                                    : undefined
                                                            }
                                                            className="align-middle"
                                                        >
                                                            <div className="flex flex-wrap items-center gap-1.5 text-sm font-medium">
                                                                <span className="truncate">
                                                                    {
                                                                        row
                                                                            .event
                                                                            .name
                                                                    }
                                                                </span>
                                                                {isTeam && (
                                                                    <Badge
                                                                        variant="outline"
                                                                        className="text-[11px]"
                                                                    >
                                                                        {t(
                                                                            'Team',
                                                                        )}
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                            {row.event
                                                                .weight_category && (
                                                                <div className="mt-0.5 truncate text-xs text-muted-foreground">
                                                                    {
                                                                        row
                                                                            .event
                                                                            .weight_category
                                                                    }
                                                                </div>
                                                            )}
                                                        </ListingCell>
                                                    )}
                                                    {(!isTeam ||
                                                        startsMedal) && (
                                                        <ListingCell
                                                            rowSpan={
                                                                isTeam
                                                                    ? teamRowSpan
                                                                    : undefined
                                                            }
                                                            className="align-middle"
                                                        >
                                                            <div className="truncate text-sm font-medium">
                                                                {
                                                                    row
                                                                        .tournament
                                                                        .name
                                                                }
                                                            </div>
                                                            {row.tournament
                                                                .date_from && (
                                                                <div className="text-xs text-muted-foreground">
                                                                    {formatDate(
                                                                        row
                                                                            .tournament
                                                                            .date_from,
                                                                    )}
                                                                </div>
                                                            )}
                                                        </ListingCell>
                                                    )}
                                                    {(!isTeam ||
                                                        startsMedal) && (
                                                        <ListingCell
                                                            rowSpan={
                                                                isTeam
                                                                    ? teamRowSpan
                                                                    : undefined
                                                            }
                                                            className="align-middle text-sm text-muted-foreground"
                                                        >
                                                            {row.session_name ??
                                                                '—'}
                                                        </ListingCell>
                                                    )}
                                                </TableRow>,
                                            );

                                            return rows;
                                        },
                                    );
                                })()}
                            </TableBody>
                        </ListingTable>
                    )
                )}
            </ListingLayout>

            <MedalDetailDialog
                row={selectedRow}
                open={modalOpen}
                onOpenChange={setModalOpen}
                ranks={lists.ranks}
            />
        </>
    );
}
