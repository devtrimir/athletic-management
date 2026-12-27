import { ListingTabs } from '@/components/data-table/listing-tabs';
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
    data,
}: {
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
                </div>

                <ViewRows data={data} />
            </div>
        </div>
    );
}

function ViewRows({ data }: { data: ExternalCoachingData }) {
    switch (data.view) {
        case 'attendance':
            return <AttendanceRows {...data} />;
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
}: Extract<ExternalCoachingData, { view: 'attendance' }>) {
    const selected = months.find((row) => row.month === month);

    return (
        <div className="space-y-4">
            <AttendanceMonths months={months} selected={month} />
            {selected && <MonthDays label={selected.label} days={days} />}
        </div>
    );
}
