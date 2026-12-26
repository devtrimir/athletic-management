import { Link } from '@inertiajs/react';
import { Eye, Pencil } from 'lucide-react';
import { edit as editAssignment } from '@/actions/App/Http/Controllers/ExternalCoachingAssignmentController';
import {
    ListingCell,
    StickyLeftCell,
    stickyRightBodyCellClass,
} from '@/components/data-table/table-primitives';
import { MemberPhotoPreview } from '@/components/members/member-photo-preview';
import { Button } from '@/components/ui/button';
import { TableRow } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { attendanceModeLabel } from '@/lib/external-coaching';
import { AssignmentStatusBadge } from './assignment-status-badge';
import { scheduleLabel } from './schedule-label';
import { STICKY_LEFT } from './table-columns';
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
            <StickyLeftCell
                left={STICKY_LEFT.serial}
                className="text-center font-mono text-muted-foreground tabular-nums"
            >
                {serial}
            </StickyLeftCell>
            <StickyLeftCell left={STICKY_LEFT.photo}>
                <MemberPhotoPreview
                    photoPath={member?.photo_path}
                    name={member?.full_name ?? ''}
                />
            </StickyLeftCell>
            <StickyLeftCell left={STICKY_LEFT.member}>
                <span className="block truncate font-medium">
                    {member?.full_name ?? t('Unknown member')}
                </span>
                {member?.pno && (
                    <span className="block truncate text-[11px] text-muted-foreground">
                        {member.pno}
                    </span>
                )}
            </StickyLeftCell>
            <ListingCell>{assignment.external_coach?.name ?? '-'}</ListingCell>
            <ListingCell>{assignment.training_venue?.name ?? '-'}</ListingCell>
            <ListingCell>{assignment.sport?.name ?? '-'}</ListingCell>
            <ListingCell>
                <span className="block truncate">
                    {scheduleLabel(assignment, t)}
                </span>
            </ListingCell>
            <ListingCell>
                {attendanceModeLabel(assignment.attendance_mode, t)}
            </ListingCell>
            <ListingCell>{formatDate(assignment.start_date)}</ListingCell>
            <ListingCell>{formatDate(assignment.end_date)}</ListingCell>
            <ListingCell>
                <AssignmentStatusBadge
                    status={assignment.status}
                    className="px-1.5 py-0 text-[10px]"
                />
            </ListingCell>
            <ListingCell className={stickyRightBodyCellClass}>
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
