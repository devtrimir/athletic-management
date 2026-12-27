import { Head } from '@inertiajs/react';
import { TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { PerformanceForm } from '@/components/external-coaching/performance/submit/performance-form';
import { RecentUpdates } from '@/components/external-coaching/performance/submit/recent-updates';
import { SelectedAthletePanel } from '@/components/external-coaching/performance/submit/selected-athlete-panel';
import type { PerformanceUpdate } from '@/components/external-coaching/performance/submit/types';
import { PortalHeader } from '@/components/external-coaching/portal/portal-header';
import type { PortalAssignment } from '@/components/external-coaching/portal/types';
import { useTranslation } from '@/hooks/use-translation';

export default function ExternalCoachPerformanceIndex({
    assignments,
    selectedAssignmentId,
    updates,
    updatesTotal,
    performanceLevels,
}: {
    assignments: PortalAssignment[];
    selectedAssignmentId: string | null;
    updates: PerformanceUpdate[];
    updatesTotal: number;
    performanceLevels: string[];
}) {
    const { t } = useTranslation();
    const [assignmentId, setAssignmentId] = useState(
        selectedAssignmentId ?? '',
    );

    return (
        <>
            <Head title={t('Performance updates')} />

            <main className="min-h-screen overflow-x-hidden bg-muted/20">
                <div className="mx-auto grid w-full max-w-6xl min-w-0 gap-4 px-3 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:gap-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:py-8">
                    <section className="min-w-0 space-y-4 sm:space-y-5">
                        <PortalHeader
                            icon={TrendingUp}
                            title={t('Performance updates')}
                            description={t(
                                'Record training progress for assigned athletes and keep updates ready for review.',
                            )}
                        />
                        <SelectedAthletePanel
                            assignment={assignments.find(
                                ({ id }) => String(id) === assignmentId,
                            )}
                        />
                        <RecentUpdates
                            updates={updates}
                            total={updatesTotal}
                            className="hidden lg:block"
                        />
                    </section>

                    <PerformanceForm
                        assignments={assignments}
                        assignmentId={assignmentId}
                        onAssignmentChange={setAssignmentId}
                        performanceLevels={performanceLevels}
                    />

                    {/* On small screens the list comes after the form. */}
                    <RecentUpdates
                        updates={updates}
                        total={updatesTotal}
                        className="lg:hidden"
                    />
                </div>
            </main>
        </>
    );
}
