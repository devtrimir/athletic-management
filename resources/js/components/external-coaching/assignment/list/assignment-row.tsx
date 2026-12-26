import { Link } from '@inertiajs/react';
import { Eye, Pencil } from 'lucide-react';
import { edit as editAssignment } from '@/actions/App/Http/Controllers/ExternalCoachingAssignmentController';
import { ListingCell } from '@/components/data-table/table-primitives';
import { MemberPhotoPreview } from '@/components/members/member-photo-preview';
import { Button } from '@/components/ui/button';
import { TableRow } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { attendanceModeLabel } from '@/lib/external-coaching';
import { AssignmentStatusBadge } from './assignment-status-badge';
import { scheduleLabel } from './schedule-label';
import type { ListedAssignment } from './types';

/** A click anywhere in the row opens the details. */
export function AssignmentRow({
    assignment,
    serial,
    canEdit,
    onView,
}: {
    assignment: ListedAssignment;
    serial: number;
    canEdit: boolean;
    onView: () => void;
}) {
    const { t } = useTranslation();
    const { member } = assignment;

    return (
        <TableRow className="cursor-pointer" onClick={onView}>
            <ListingCell
                column="sno"
                className="text-center font-mono text-muted-foreground tabular-nums"
            >
                {serial}
            </ListingCell>
            <ListingCell column="photo">
                <MemberPhotoPreview
                    photoPath={member?.photo_path}
                    name={member?.full_name ?? ''}
                />
            </ListingCell>
            <ListingCell column="member">
                <span className="block font-medium">
                    {member?.full_name ?? t('Unknown member')}
                </span>
                {member?.pno && (
                    <span className="block text-[11px] text-muted-foreground">
                        {member.pno}
                    </span>
                )}
            </ListingCell>
            <ListingCell column="coach">
                {assignment.external_coach?.name ?? '-'}
            </ListingCell>
            <ListingCell column="phone">
                {assignment.external_coach?.phone || '-'}
            </ListingCell>
            <ListingCell column="venue">
                {assignment.training_venue?.name ?? '-'}
            </ListingCell>
            <ListingCell column="sport">
                {assignment.sport?.name ?? '-'}
            </ListingCell>
            <ListingCell column="schedule">
                {scheduleLabel(assignment, t)}
            </ListingCell>
            <ListingCell column="attendance_mode">
                {attendanceModeLabel(assignment.attendance_mode, t)}
            </ListingCell>
            <ListingCell column="start">
                {formatDate(assignment.start_date)}
            </ListingCell>
            <ListingCell column="end">
                {formatDate(assignment.end_date)}
            </ListingCell>
            <ListingCell column="permission">
                {assignment.permission_reference_number || '-'}
            </ListingCell>
            <ListingCell column="remarks">
                {assignment.remarks || '-'}
            </ListingCell>
            <ListingCell column="status">
                <AssignmentStatusBadge
                    status={assignment.status}
                    className="px-1.5 py-0 text-[10px]"
                />
            </ListingCell>
            <ListingCell column="actions">
                <RowActions
                    assignmentId={assignment.id}
                    canEdit={canEdit}
                    onView={onView}
                />
            </ListingCell>
        </TableRow>
    );
}

function RowActions({
    assignmentId,
    canEdit,
    onView,
}: {
    assignmentId: number;
    canEdit: boolean;
    onView: () => void;
}) {
    const { t } = useTranslation();

    return (
        <div
            className="flex items-center justify-end gap-0.5"
            onClick={(event) => event.stopPropagation()}
        >
            <Button
                size="icon"
                variant="ghost"
                title={t('View')}
                onClick={onView}
            >
                <Eye className="size-4" />
            </Button>
            {canEdit && (
                <Button asChild size="icon" variant="ghost" title={t('Edit')}>
                    <Link href={editAssignment.url(assignmentId)}>
                        <Pencil className="size-4" />
                    </Link>
                </Button>
            )}
        </div>
    );
}
