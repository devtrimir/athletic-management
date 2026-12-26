import { Head, Link } from '@inertiajs/react';
import { show } from '@/actions/App/Http/Controllers/ExternalCoachController';
import { AssignmentFilters } from '@/components/external-coaches/assignments/assignment-filters';
import { AssignmentsTable } from '@/components/external-coaches/assignments/assignments-table';
import { AssignmentsToolbar } from '@/components/external-coaches/assignments/assignments-toolbar';
import { describeAssignment } from '@/components/external-coaches/assignments/describe-assignment';
import { exportAssignments } from '@/components/external-coaches/assignments/export-assignments';
import { printAssignments } from '@/components/external-coaches/assignments/print-assignments';
import type {
    AssignedCoach,
    AssignmentFilters as Filters,
    PaginatedCoachAssignments,
} from '@/components/external-coaches/assignments/types';
import { CoachTabs } from '@/components/external-coaches/coach-tabs';
import { ListingPagination } from '@/components/listing-pagination';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';

export default function ExternalCoachesAssignments({
    externalCoach: coach,
    assignments,
    activeAssignmentMemberIds,
    activeAssignmentsCount,
    filters,
    statusOptions,
    perPage,
}: {
    externalCoach: AssignedCoach;
    assignments: PaginatedCoachAssignments;
    activeAssignmentMemberIds: number[];
    activeAssignmentsCount: number;
    filters: Filters;
    statusOptions: string[];
    perPage: number;
}) {
    const { t } = useTranslation();
    const described = assignments.data.map((assignment) =>
        describeAssignment(assignment, activeAssignmentMemberIds, t),
    );

    return (
        <>
            <Head title={`${coach.name} - ${t('Assignments')}`} />

            <div className="space-y-6 py-4 md:py-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-xl font-semibold tracking-tight">
                            {t('Assignments')} - {coach.name}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            {coach.phone ?? coach.email}
                        </p>
                    </div>
                    <Button asChild variant="outline" className="w-fit">
                        <Link href={show.url(coach.id)}>
                            {t('Back to coach')}
                        </Link>
                    </Button>
                </div>

                <CoachTabs coachId={coach.id} current="assignments">
                    <section className="rounded-lg border bg-card p-5">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                            <h2 className="text-base font-semibold">
                                {t('Player assignments')}
                            </h2>
                            <span className="text-sm text-muted-foreground">
                                {t('Active players')}: {activeAssignmentsCount}
                            </span>
                        </div>
                        <AssignmentFilters
                            coachId={coach.id}
                            filters={filters}
                            statusOptions={statusOptions}
                            perPage={perPage}
                        />
                        <AssignmentsToolbar
                            paginator={assignments}
                            onPrint={() =>
                                printAssignments(coach, described, t)
                            }
                            onExport={() =>
                                exportAssignments(coach.id, described, t)
                            }
                        />
                        <AssignmentsTable
                            coachId={coach.id}
                            assignments={described}
                        />
                        <ListingPagination
                            paginator={assignments}
                            itemLabel={t('assignments')}
                            rowsPerPage={perPage}
                        />
                    </section>
                </CoachTabs>
            </div>
        </>
    );
}
