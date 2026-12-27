import { Link } from '@inertiajs/react';
import { ListChecks } from 'lucide-react';
import { index as attendancesIndex } from '@/actions/App/Http/Controllers/ExternalTrainingAttendanceController';
import { ListingTabs } from '@/components/data-table/listing-tabs';
import { useRememberListAddress } from '@/components/external-coaching/attendance/list-address';
import { Button } from '@/components/ui/button';
import { listingUrl } from '@/hooks/use-listing-filters';
import { useTranslation } from '@/hooks/use-translation';
import { Assignments } from './assignments';
import { AttendanceMonths } from './attendance-months';
import { AttendanceSummary } from './attendance-summary';
import { MonthDays } from './month-days';
import { PerformanceUpdates } from './performance-updates';
import { TabFilters } from './tab-filters';
import type { ExternalCoachingData, ExternalCoachingView } from './types';
import { useTabAddress } from './use-tab-address';

const VIEW_LABELS: [ExternalCoachingView, string][] = [
    ['attendance', 'Attendance'],
    ['performance', 'Performance'],
    ['assignments', 'Assignments'],
];

/** Totals first, then the rows of one view, so that years of records stay readable. */
export function ExternalCoachingTab({
    memberId,
    canReview,
    data,
}: {
    memberId: number;
    /** Whether the user may review attendance records. */
    canReview: boolean;
    data: ExternalCoachingData | undefined;
}) {
    const { t } = useTranslation();
    const { addressWith } = useTabAddress();

    if (data === undefined) {
        return null;
    }

    const views = VIEW_LABELS.filter(([view]) => view in data.counts);

    return (
        <div className="rounded-xl border bg-card p-6">
            <div className="mx-auto w-full max-w-6xl space-y-4">
                {data.summary && <AttendanceSummary summary={data.summary} />}

                <div className="flex flex-wrap items-center gap-3">
                    <ListingTabs
                        value={data.view}
                        tabs={views.map(([view, label]) => ({
                            value: view,
                            label: t(label),
                            href: addressWith({ view }),
                            count: data.counts[view],
                        }))}
                        preserveScroll
                    />
                    <TabFilters
                        filters={data.filters}
                        trainings={data.trainings}
                        years={data.years}
                    />
                    {data.view === 'attendance' && (
                        <AttendanceListLink memberId={memberId} />
                    )}
                </div>

                <ViewRows data={data} canReview={canReview} />
            </div>
        </div>
    );
}

/** The list has the review, the print and the Excel file for all records of the athlete. */
function AttendanceListLink({ memberId }: { memberId: number }) {
    const { t } = useTranslation();

    return (
        <Button asChild variant="outline" size="sm" className="sm:ml-auto">
            <Link
                href={listingUrl(attendancesIndex.url(), {
                    member_id: String(memberId),
                })}
            >
                <ListChecks className="size-4" />
                {t('Open in attendance list')}
            </Link>
        </Button>
    );
}

function ViewRows({
    data,
    canReview,
}: {
    data: ExternalCoachingData;
    canReview: boolean;
}) {
    switch (data.view) {
        case 'attendance':
            return <AttendanceRows {...data} canReview={canReview} />;
        case 'performance':
            return <PerformanceUpdates updates={data.updates} />;
        case 'assignments':
            return <Assignments assignments={data.assignments} />;
    }
}

/** The months, and below them the days of the chosen one. */
function AttendanceRows({
    months,
    month,
    days,
    canReview,
}: Extract<ExternalCoachingData, { view: 'attendance' }> & {
    canReview: boolean;
}) {
    useRememberListAddress();
    const selected = months.find((row) => row.month === month);

    return (
        <div className="space-y-4">
            <AttendanceMonths months={months} selected={month} />
            {selected && (
                <MonthDays
                    label={selected.label}
                    days={days}
                    canReview={canReview}
                />
            )}
        </div>
    );
}
