import { Head, router, setLayoutProps, usePage } from '@inertiajs/react';
import { useState } from 'react';
import * as ReportController from '@/actions/App/Http/Controllers/ReportController';
import { ListingLayout } from '@/components/data-table/listing-layout';
import type { MemberOption } from '@/components/member-picker';
import { PointsUpdatesListener } from '@/components/points/points-updates-listener';
import { DrilldownDialog } from '@/components/reports/player-performance/drilldown-dialog';
import { MemberDetailDialog } from '@/components/reports/player-performance/member-detail-dialog';
import { RankingFilterPills } from '@/components/reports/player-performance/ranking-filter-pills';
import type { RankingFilterLists } from '@/components/reports/player-performance/ranking-filter-pills';
import { RankingGroup } from '@/components/reports/player-performance/ranking-group';
import { RankingPagination } from '@/components/reports/player-performance/ranking-pagination';
import { SummaryCards } from '@/components/reports/player-performance/summary-cards';
import type {
    DrilldownRequest,
    RankingData,
} from '@/components/reports/player-performance/types';
import { useRankingFilters } from '@/components/reports/player-performance/use-ranking-filters';
import type { RankingFilterProps } from '@/components/reports/player-performance/use-ranking-filters';
import { useTranslation } from '@/hooks/use-translation';
import type { RankOption } from '@/lib/ranks';

export default function PlayerPerformanceRanking({
    report,
    data,
    filters: filterProps,
    selected_members: selectedMembers,
    ranks,
    ...lists
}: RankingFilterLists & {
    report: { key: string; name_en: string };
    data: RankingData;
    filters: RankingFilterProps;
    selected_members: MemberOption[];
    ranks: RankOption[];
}) {
    const { t } = useTranslation();
    const organizationId = usePage().props.auth.user?.organization_id;
    const filters = useRankingFilters(report.key, filterProps, selectedMembers);

    // The addresses stay while a dialog closes, so its content does not vanish.
    const [memberUrl, setMemberUrl] = useState<string | null>(null);
    const [memberOpen, setMemberOpen] = useState(false);
    const [results, setResults] = useState<{
        title: string;
        url: string | null;
    }>({ title: '', url: null });
    const [resultsOpen, setResultsOpen] = useState(false);

    setLayoutProps({
        breadcrumbs: [
            { title: t('Reports'), href: ReportController.index().url },
            { title: report.name_en },
        ],
    });

    function openMember(memberId: number): void {
        const { url } = ReportController.memberPerformanceDetail(
            { key: report.key, member: memberId },
            { query: filters.query },
        );

        setMemberUrl(url);
        setMemberOpen(true);
    }

    function openResults(request: DrilldownRequest): void {
        const { url } = ReportController.playerPerformanceDrilldown(
            report.key,
            {
                query: {
                    ...filters.query,
                    dimension: request.dimension,
                    metric: request.metric,
                    // Undefined values are left out of the address.
                    dimension_id: request.dimensionId ?? undefined,
                    member_id: request.memberId,
                },
            },
        );

        setResults({ title: request.title, url });
        setResultsOpen(true);
    }

    return (
        <>
            <Head title={report.name_en} />

            {organizationId && (
                <PointsUpdatesListener
                    organizationId={organizationId}
                    onFinished={() => router.reload()}
                />
            )}

            <ListingLayout
                title={report.name_en}
                description={t(
                    'Review ranked player performance across points, medals, participation, and awards.',
                )}
                filters={<RankingFilterPills state={filters} lists={lists} />}
                hasFilters={filters.hasFilters}
                onClearFilters={filters.clearAll}
                footer={<RankingPagination page={data.pagination} />}
            >
                <div className="h-full space-y-4 overflow-y-auto pr-1">
                    <SummaryCards summary={data.summary} />

                    <div className="space-y-5">
                        {data.groups.length === 0 && (
                            <div className="rounded-lg border py-10 text-center text-muted-foreground">
                                {t('No records found')}
                            </div>
                        )}

                        {data.groups.map((group) => (
                            <RankingGroup
                                key={group.key}
                                group={group}
                                ranks={ranks}
                                onOpenMember={openMember}
                                onOpenResults={openResults}
                            />
                        ))}
                    </div>
                </div>
            </ListingLayout>

            <MemberDetailDialog
                url={memberUrl}
                open={memberOpen}
                onOpenChange={setMemberOpen}
                ranks={ranks}
            />
            <DrilldownDialog
                title={results.title}
                url={results.url}
                open={resultsOpen}
                onOpenChange={setResultsOpen}
            />
        </>
    );
}
