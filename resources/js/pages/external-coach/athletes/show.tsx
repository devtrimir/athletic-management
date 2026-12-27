import { Head } from '@inertiajs/react';
import { AthleteHeader } from '@/components/external-coaching/athlete/athlete-header';
import { AttendanceHistory } from '@/components/external-coaching/athlete/attendance-history';
import { HistoryTabs } from '@/components/external-coaching/athlete/history-tabs';
import { PerformanceHistory } from '@/components/external-coaching/athlete/performance-history';
import type { AthletePageProps } from '@/components/external-coaching/athlete/types';
import { useTranslation } from '@/hooks/use-translation';

export default function ExternalCoachAthleteShow(props: AthletePageProps) {
    const { t } = useTranslation();
    const { athlete, assignments, readOnly } = props;

    return (
        <>
            <Head title={athlete.full_name} />

            <main className="min-h-screen overflow-x-hidden bg-muted/20">
                <div className="mx-auto flex w-full max-w-6xl min-w-0 flex-col gap-4 px-3 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:gap-6 sm:px-6 lg:py-8">
                    <AthleteHeader
                        athlete={athlete}
                        assignment={assignments[0]}
                        readOnly={readOnly}
                    >
                        <HistoryTabs
                            activeTab={props.activeTab}
                            links={props.tabLinks}
                            counts={props.tabCounts}
                        />
                    </AthleteHeader>

                    {readOnly && (
                        <p className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-700/70 dark:bg-amber-900/20 dark:text-amber-100">
                            {t(
                                'Training with you has ended. This history is read-only.',
                            )}
                        </p>
                    )}

                    {props.activeTab === 'attendance' ? (
                        <AttendanceHistory
                            attendances={props.attendances}
                            filters={props.attendanceFilters}
                        />
                    ) : (
                        <PerformanceHistory
                            updates={props.performanceUpdates}
                            filters={props.performanceFilters}
                        />
                    )}
                </div>
            </main>
        </>
    );
}
