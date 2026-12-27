import { Head, setLayoutProps } from '@inertiajs/react';
import {
    index,
    show,
} from '@/actions/App/Http/Controllers/ExternalCoachController';
import { AssignmentFilters } from '@/components/external-coaches/assignments/assignment-filters';
import { AssignmentsTable } from '@/components/external-coaches/assignments/assignments-table';
import { AssignmentsToolbar } from '@/components/external-coaches/assignments/assignments-toolbar';
import { describeAssignment } from '@/components/external-coaches/assignments/describe-assignment';
import type {
    AssignmentFilters as Filters,
    PaginatedCoachAssignments,
} from '@/components/external-coaches/assignments/types';
import { useAssignmentsOutput } from '@/components/external-coaches/assignments/use-assignments-output';
import { ExternalCoachProfileLayout } from '@/components/external-coaches/show/profile-layout';
import type { ExternalCoachProfile } from '@/components/external-coaches/show/types';
import { ListingPagination } from '@/components/listing-pagination';
import { useTranslation } from '@/hooks/use-translation';

export default function ExternalCoachesAssignments({
    externalCoach: coach,
    assignments,
    activeAssignmentsCount,
    filters,
    statusOptions,
    perPage,
}: {
    externalCoach: ExternalCoachProfile;
    assignments: PaginatedCoachAssignments;
    activeAssignmentsCount: number;
    filters: Filters;
    statusOptions: string[];
    perPage: number;
}) {
    const { t } = useTranslation();
    const output = useAssignmentsOutput(coach);
    const described = assignments.data.map((assignment) =>
        describeAssignment(assignment, t),
    );

    setLayoutProps({
        breadcrumbs: [
            { title: t('External coaches'), href: index.url() },
            { title: coach.name, href: show.url(coach.id) },
            { title: t('Assignments') },
        ],
    });

    return (
        <>
            <Head title={`${coach.name} - ${t('Assignments')}`} />

            <ExternalCoachProfileLayout coach={coach} current="assignments">
                <section className="rounded-xl border bg-card p-6">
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
                        disabled={output.isLoading}
                        onPrint={output.print}
                        onExport={output.exportCsv}
                    />
                    <AssignmentsTable
                        coachId={coach.id}
                        assignments={described}
                        firstSerial={assignments.from ?? 1}
                    />
                    <ListingPagination
                        paginator={assignments}
                        itemLabel={t('assignments')}
                        rowsPerPage={perPage}
                    />
                </section>
            </ExternalCoachProfileLayout>
        </>
    );
}
