import {
    ActionsHead,
    ListingColumnHeads,
    ListingColumnWidths,
} from '@/components/data-table/listing-columns';
import { ListingTable } from '@/components/data-table/listing-layout';
import {
    TableBody,
    TableCell,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { AssignmentRow } from './assignment-row';
import { ACTIONS_WIDTH, COLUMNS, TABLE_MIN_WIDTH } from './table-columns';
import type { ListedAssignment, PaginatedAssignments } from './types';

export function AssignmentsTable({
    assignments,
    canEdit,
    onView,
}: {
    assignments: PaginatedAssignments;
    canEdit: boolean;
    onView: (assignment: ListedAssignment) => void;
}) {
    const { t } = useTranslation();

    return (
        <ListingTable minWidth={TABLE_MIN_WIDTH}>
            <colgroup>
                <ListingColumnWidths columns={COLUMNS} />
                <col style={{ width: ACTIONS_WIDTH }} />
            </colgroup>
            <TableHeader className="sticky top-0 z-20">
                <TableRow className="hover:bg-transparent">
                    <ListingColumnHeads columns={COLUMNS} />
                    <ActionsHead />
                </TableRow>
            </TableHeader>
            <TableBody>
                {assignments.data.length === 0 && (
                    <TableRow>
                        <TableCell
                            colSpan={COLUMNS.length + 1}
                            className="py-12 text-center text-muted-foreground"
                        >
                            {t('No external coaching assignments found.')}
                        </TableCell>
                    </TableRow>
                )}
                {assignments.data.map((assignment, index) => (
                    <AssignmentRow
                        key={assignment.id}
                        assignment={assignment}
                        serial={(assignments.from ?? 1) + index}
                        canEdit={canEdit}
                        onView={() => onView(assignment)}
                    />
                ))}
            </TableBody>
        </ListingTable>
    );
}
