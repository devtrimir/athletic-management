import { Head, setLayoutProps } from '@inertiajs/react';
import { useState } from 'react';
import { ListingLayout } from '@/components/data-table/listing-layout';
import { ListingPagination } from '@/components/listing-pagination';
import { ExportTournamentsDialog } from '@/components/tournaments/list/export-tournaments-dialog';
import { ListActions } from '@/components/tournaments/list/list-actions';
import { printTournaments } from '@/components/tournaments/list/print/print-tournaments';
import { QuickOverviewDialog } from '@/components/tournaments/list/quick-overview-dialog';
import { TOURNAMENTS_TABLE } from '@/components/tournaments/list/table-columns';
import { TournamentFilterPills } from '@/components/tournaments/list/tournament-filter-pills';
import { TournamentsTable } from '@/components/tournaments/list/tournaments-table';
import type {
    ListedTournament,
    TournamentsIndexProps,
} from '@/components/tournaments/list/types';
import { useSeenTournaments } from '@/components/tournaments/list/use-seen-tournaments';
import { useTournamentFilters } from '@/components/tournaments/list/use-tournament-filters';
import { useIdSelection } from '@/hooks/use-id-selection';
import { useOrganisationName } from '@/hooks/use-organisation-name';
import { useTranslation } from '@/hooks/use-translation';

export default function TournamentsIndex({
    tournaments,
    filters,
    defaultSessionId,
    ...lists
}: TournamentsIndexProps) {
    const { t } = useTranslation();
    const organisationName = useOrganisationName();
    const filterState = useTournamentFilters(filters, defaultSessionId);
    // Kept while moving between pages, so rows of several pages can be exported.
    const selection = useIdSelection();
    const [exportOpen, setExportOpen] = useState(false);
    const [overview, setOverview] = useState<ListedTournament | null>(null);

    setLayoutProps({ breadcrumbs: [{ title: t('Tournaments') }] });

    const seenTournaments = useSeenTournaments(tournaments.data);

    function printList(): void {
        printTournaments(
            selection.ids.size > 0
                ? seenTournaments(selection.ids)
                : tournaments.data,
            organisationName,
            t,
        );
    }

    return (
        <>
            <Head title={t('Tournaments')} />

            <ListingLayout
                title={t('Tournaments')}
                description={t('Manage tournaments')}
                search={{
                    value: filterState.search,
                    onChange: filterState.setSearch,
                    placeholder: t('Search tournaments…'),
                }}
                columnChoice={TOURNAMENTS_TABLE}
                actions={
                    <ListActions
                        selectedCount={selection.ids.size}
                        onExport={() => setExportOpen(true)}
                        onPrint={printList}
                    />
                }
                filters={
                    <TournamentFilterPills state={filterState} lists={lists} />
                }
                hasFilters={filterState.hasFilters}
                onClearFilters={filterState.clear}
                resultCount={tournaments.total}
                footer={
                    <ListingPagination
                        paginator={tournaments}
                        itemLabel={t('tournaments')}
                    />
                }
            >
                <TournamentsTable
                    tournaments={tournaments}
                    hasFilters={filterState.hasFilters}
                    selection={selection}
                    onQuickOverview={setOverview}
                />
            </ListingLayout>

            <ExportTournamentsDialog
                open={exportOpen}
                onOpenChange={setExportOpen}
                selectedIds={selection.ids}
                filters={filters}
                totalCount={tournaments.total}
            />
            {overview && (
                <QuickOverviewDialog
                    tournament={overview}
                    onClose={() => setOverview(null)}
                />
            )}
        </>
    );
}
