import { Head, setLayoutProps } from '@inertiajs/react';
import { useState } from 'react';
import MedalsExportController from '@/actions/App/Http/Controllers/MedalsExportController';
import ReportsMedalsController from '@/actions/App/Http/Controllers/ReportsMedalsController';
import { ListingLayout } from '@/components/data-table/listing-layout';
import { ListingTabs } from '@/components/data-table/listing-tabs';
import { ListingPagination } from '@/components/listing-pagination';
import { DetailsTable } from '@/components/reports/medals/details/details-table';
import { MedalCounts } from '@/components/reports/medals/details/medal-counts';
import { useMedalDetails } from '@/components/reports/medals/details/use-medal-details';
import { ActiveFilters } from '@/components/reports/medals/filters/active-filters';
import { AdvancedFilters } from '@/components/reports/medals/filters/advanced-filters';
import { reportUrl } from '@/components/reports/medals/filters/medal-query';
import type {
    EventOption,
    MedalFilterLists,
    TournamentOption,
} from '@/components/reports/medals/filters/types';
import { useMedalFilterOptions } from '@/components/reports/medals/filters/use-medal-filter-options';
import { useMedalFilterPills } from '@/components/reports/medals/filters/use-medal-filter-pills';
import { useMedalFilters } from '@/components/reports/medals/filters/use-medal-filters';
import { MedalDetailDialog } from '@/components/reports/medals/medal-detail-dialog';
import { ReportBody } from '@/components/reports/medals/report-body';
import { TallyChart } from '@/components/reports/medals/tally/tally-chart';
import { TallySummary } from '@/components/reports/medals/tally/tally-summary';
import { TallyTable } from '@/components/reports/medals/tally/tally-table';
import { useMedalTally } from '@/components/reports/medals/tally/use-medal-tally';
import type { MedalRow } from '@/components/reports/medals/types';
import { ReportViewTabs } from '@/components/reports/report-view-tabs';
import { reportColumnChoice } from '@/components/reports/show/column-choice';
import { OutputButtons } from '@/components/reports/show/output-buttons';
import type { ReportColumn } from '@/components/reports/show/types';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';

type ReportTab = 'tally' | 'detail';

export default function ReportsMedals({
    initialTab = 'tally',
    columns,
    linkedTournament,
    linkedEvent,
    ...lists
}: MedalFilterLists & {
    initialTab?: ReportTab;
    /** The columns of each tab. */
    columns: Record<ReportTab, ReportColumn[]>;
    /** The tournament and event in the page address. */
    linkedTournament: TournamentOption | null;
    linkedEvent: EventOption | null;
}) {
    const { t } = useTranslation();
    const [tab, setTab] = useState<ReportTab>(initialTab);
    const isTally = tab === 'tally';
    const pageTitle = isTally ? t('Medal Tally') : t('Medal Detail');

    setLayoutProps({
        breadcrumbs: [{ title: t('Reports') }, { title: pageTitle }],
    });

    const filters = useMedalFilters(linkedTournament, linkedEvent);
    const filterOptions = useMedalFilterOptions(lists);
    const filterPills = useMedalFilterPills(filters, filterOptions);
    const [advancedOpen, setAdvancedOpen] = useState(false);

    const tally = useMedalTally(filters, isTally);
    const { details, ...detailList } = useMedalDetails(filters, !isTally);

    // The row stays while the dialog closes, so its content does not vanish.
    const [selectedMedal, setSelectedMedal] = useState<MedalRow | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);

    function openMedal(row: MedalRow): void {
        setSelectedMedal(row);
        setDialogOpen(true);
    }

    function openTier(tierCode: string): void {
        const tier = lists.tiers.find(({ code }) => code === tierCode);

        filters.update({
            tier_ids: tier ? [String(tier.id)] : [],
            event_types: tally.loadedMode === 'team' ? ['team'] : [],
        });
        setTab('detail');
    }

    const tabQuery = filters.buildQuery();
    const outputQuery = filters.buildQuery({
        tab,
        ...(isTally ? { group_by: tally.mode } : {}),
    });
    const columnChoice = reportColumnChoice(
        isTally ? 'medal-tally' : 'medal-details',
        columns[tab],
    );
    const outputUrls = {
        printUrl: (chosen: string[]) =>
            reportUrl(ReportsMedalsController.print.url(), {
                ...outputQuery,
                print_sections: tab,
                columns: chosen,
            }),
        exportUrl: (chosen: string[]) =>
            reportUrl(MedalsExportController.url(), {
                ...outputQuery,
                columns: chosen,
            }),
    };
    const tallyStatus = {
        loading: tally.loading,
        error: tally.error,
        isEmpty: tally.rows.length === 0,
    };
    const tallyDescription =
        tally.mode === 'team'
            ? t('Only events marked as team events are shown here.')
            : t('Tier totals exclude display-only medals.');

    return (
        <>
            <Head title={pageTitle} />

            <ListingLayout
                title={pageTitle}
                description={
                    isTally
                        ? tallyDescription
                        : t(
                              'Player-level medal records with tournament and event context.',
                          )
                }
                search={{
                    value: filters.searchDraft,
                    onChange: filters.setSearchDraft,
                    placeholder: t('Search athlete / PNO…'),
                }}
                actions={
                    <OutputButtons
                        columnChoice={columnChoice}
                        filterState={outputUrls}
                    />
                }
                columnChoice={columnChoice}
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
                hasFilters={filters.hasFilters}
                onClearFilters={filters.clearAll}
                banner={
                    <>
                        {filters.hasFilters && (
                            <ActiveFilters
                                state={filters}
                                options={filterOptions}
                            />
                        )}

                        {advancedOpen && (
                            <AdvancedFilters
                                state={filters}
                                options={filterOptions}
                            />
                        )}

                        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
                            {isTally && (
                                <TallySummary
                                    rows={tally.rows}
                                    mode={tally.mode}
                                    onModeChange={tally.changeMode}
                                />
                            )}
                            {!isTally &&
                                details !== null &&
                                details.medal_total > 0 && (
                                    <MedalCounts
                                        counts={details.medal_counts}
                                        total={details.medal_total}
                                    />
                                )}
                        </div>
                    </>
                }
                footer={
                    isTally ? (
                        <p className="shrink-0 text-xs text-muted-foreground">
                            {t(
                                'Display-only medals are visible for review but excluded from calculated medal totals.',
                            )}
                        </p>
                    ) : (
                        details && (
                            <ListingPagination
                                paginator={details}
                                itemLabel={t('player rows')}
                                rowsPerPage={detailList.perPage}
                                onPageChange={detailList.setPage}
                                onRowsPerPageChange={detailList.setPerPage}
                            />
                        )
                    )
                }
            >
                {isTally ? (
                    <ReportViewTabs
                        graph={
                            <ReportBody {...tallyStatus}>
                                <TallyChart rows={tally.rows} />
                            </ReportBody>
                        }
                    >
                        <ReportBody {...tallyStatus}>
                            <TallyTable
                                rows={tally.rows}
                                onOpenTier={openTier}
                            />
                        </ReportBody>
                    </ReportViewTabs>
                ) : (
                    <ReportBody
                        loading={detailList.loading}
                        error={detailList.error}
                        isEmpty={!details || details.data.length === 0}
                    >
                        <DetailsTable
                            rows={details?.data ?? []}
                            columns={columns.detail}
                            onOpen={openMedal}
                        />
                    </ReportBody>
                )}
            </ListingLayout>

            <MedalDetailDialog
                row={selectedMedal}
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                ranks={lists.ranks}
            />
        </>
    );
}
