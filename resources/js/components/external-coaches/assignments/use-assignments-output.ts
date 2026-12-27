import { router } from '@inertiajs/react';
import { useState } from 'react';
import type { ExternalCoachProfile } from '@/components/external-coaches/show/types';
import { useTranslation } from '@/hooks/use-translation';
import { describeAssignment } from './describe-assignment';
import type { AssignmentDescription } from './describe-assignment';
import { exportAssignments } from './export-assignments';
import { writeAssignmentsPrint } from './print-assignments';
import type { CoachAssignment } from './types';

/** Print and CSV file of all assignments that match the filters, not only of the shown page. */
export function useAssignmentsOutput(coach: ExternalCoachProfile) {
    const { t } = useTranslation();
    const [isLoading, setIsLoading] = useState(false);

    function loadAll(
        onLoaded: (assignments: AssignmentDescription[]) => void,
        onFailed?: () => void,
    ): void {
        let isLoaded = false;

        router.reload({
            only: ['allAssignments'],
            onStart: () => setIsLoading(true),
            onSuccess: (page) => {
                const assignments = page.props
                    .allAssignments as CoachAssignment[];

                isLoaded = true;
                onLoaded(
                    assignments.map((assignment) =>
                        describeAssignment(assignment, t),
                    ),
                );
            },
            onFinish: () => {
                setIsLoading(false);

                if (!isLoaded) {
                    onFailed?.();
                }
            },
        });
    }

    function print(): void {
        // Opened before loading, because browsers block windows that open later.
        const printWindow = window.open('', '_blank', 'width=1100,height=800');

        if (!printWindow) {
            return;
        }

        loadAll(
            (assignments) =>
                writeAssignmentsPrint(printWindow, coach, assignments, t),
            () => printWindow.close(),
        );
    }

    function exportCsv(): void {
        loadAll((assignments) => exportAssignments(coach.id, assignments, t));
    }

    return { isLoading, print, exportCsv };
}
