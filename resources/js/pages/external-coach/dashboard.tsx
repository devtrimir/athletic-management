import { Head } from '@inertiajs/react';
import { ClipboardCheck } from 'lucide-react';
import { AssignedAthletes } from '@/components/external-coaching/dashboard/assigned-athletes';
import { HeaderActions } from '@/components/external-coaching/dashboard/header-actions';
import { PastAthletes } from '@/components/external-coaching/dashboard/past-athletes';
import { SummaryTiles } from '@/components/external-coaching/dashboard/summary-tiles';
import type {
    DashboardAssignment,
    DashboardSummary,
} from '@/components/external-coaching/dashboard/types';
import { PortalHeader } from '@/components/external-coaching/portal/portal-header';
import type { PaginatedListing } from '@/components/listing-pagination';
import { ListingPagination } from '@/components/listing-pagination';
import { useTranslation } from '@/hooks/use-translation';

export default function ExternalCoachDashboard({
    assignments,
    historyAssignments,
    historyTotal,
    summary,
    filters,
}: {
    assignments: PaginatedListing & { data: DashboardAssignment[] };
    historyAssignments: DashboardAssignment[];
    historyTotal: number;
    summary: DashboardSummary;
    filters: { pno: string };
}) {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('External coach dashboard')} />

            <main className="min-h-screen bg-muted/20">
                <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-3 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:gap-6 sm:px-6 lg:py-8">
                    <PortalHeader
                        icon={ClipboardCheck}
                        title={t('External coach dashboard')}
                        description={t(
                            'Review assigned athletes and submit attendance or performance updates.',
                        )}
                        actions={<HeaderActions />}
                    />
                    <SummaryTiles summary={summary} />
                    <AssignedAthletes
                        assignments={assignments.data}
                        pno={filters.pno}
                    />
                    <ListingPagination
                        paginator={assignments}
                        itemLabel={t('athletes')}
                    />
                    <PastAthletes
                        assignments={historyAssignments}
                        total={historyTotal}
                    />
                </div>
            </main>
        </>
    );
}
