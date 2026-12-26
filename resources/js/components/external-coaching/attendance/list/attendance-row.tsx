import { Link } from '@inertiajs/react';
import { ClipboardCheck, Lock } from 'lucide-react';
import type { ReactNode } from 'react';
import { show as showCoach } from '@/actions/App/Http/Controllers/ExternalCoachController';
import { show as showAttendance } from '@/actions/App/Http/Controllers/ExternalTrainingAttendanceController';
import { show as showMember } from '@/actions/App/Http/Controllers/MemberController';
import type { RowSpan } from '@/components/data-table/row-spans';
import {
    ListingCell,
    SelectionRowCheckbox,
    stickyLeftBodyCellClass,
    stickyRightBodyCellClass,
} from '@/components/data-table/table-primitives';
import { MemberPhotoPreview } from '@/components/members/member-photo-preview';
import { Button } from '@/components/ui/button';
import { TableRow } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { metersLabel } from '@/lib/external-coaching';
import { cn } from '@/lib/utils';
import {
    AttendanceStatusBadge,
    EntrySourceBadge,
    GeoStatusBadge,
    ReviewStatusBadge,
} from '../status-badges';
import type { AttendanceSpans } from './attendance-spans';
import { PINNED } from './table-columns';
import type { ListedAttendance } from './types';

export function AttendanceRow({
    attendance,
    spans,
    serial,
    isSelected,
    onToggle,
    canReview,
}: {
    attendance: ListedAttendance;
    spans: AttendanceSpans;
    serial: number;
    isSelected: boolean;
    onToggle: () => void;
    canReview: boolean;
}) {
    const { t } = useTranslation();
    const { member, external_coach: coach } = attendance;

    return (
        <TableRow
            data-attendance-id={attendance.id}
            data-state={isSelected ? 'selected' : undefined}
        >
            <ListingCell
                style={PINNED.checkbox}
                className={cn(stickyLeftBodyCellClass, 'print:hidden')}
            >
                <SelectionRowCheckbox
                    checked={isSelected}
                    onCheckedChange={onToggle}
                    label={t('Select attendance')}
                />
            </ListingCell>
            <ListingCell
                style={PINNED.serial}
                className={cn(
                    stickyLeftBodyCellClass,
                    'text-center font-mono text-muted-foreground tabular-nums',
                )}
            >
                {serial}
            </ListingCell>
            <ListingCell
                style={PINNED.date}
                className={cn(
                    stickyLeftBodyCellClass,
                    'font-medium whitespace-nowrap',
                )}
            >
                {formatDate(attendance.attendance_date)}
            </ListingCell>
            <SharedCell rowSpan={spans.source}>
                <EntrySourceBadge attendance={attendance} small />
            </SharedCell>
            <SharedCell rowSpan={spans.member}>
                <div className="flex justify-center">
                    <MemberPhotoPreview
                        photoPath={member.photo_path}
                        name={member.full_name}
                    />
                </div>
            </SharedCell>
            <SharedCell
                rowSpan={spans.member}
                className="max-w-[320px] whitespace-nowrap"
            >
                <Link
                    href={showMember.url(member.id)}
                    className="block truncate font-semibold hover:text-primary hover:underline"
                >
                    {member.full_name}
                </Link>
                {member.pno && (
                    <div className="text-[11px] text-muted-foreground">
                        {member.pno}
                    </div>
                )}
            </SharedCell>
            <SharedCell rowSpan={spans.coach}>
                <Link
                    href={showCoach.url(coach.id)}
                    className="block truncate font-medium text-primary hover:underline"
                >
                    {coach.name}
                </Link>
            </SharedCell>
            <SharedCell rowSpan={spans.venue} className="truncate">
                {attendance.training_venue.name}
            </SharedCell>
            <SharedCell rowSpan={spans.sport} className="truncate">
                {attendance.assignment?.sport?.name ?? '-'}
            </SharedCell>
            <SharedCell rowSpan={spans.attendance}>
                <AttendanceStatusBadge
                    status={attendance.attendance_status}
                    small
                />
            </SharedCell>
            <ListingCell>
                <CorrectedStatus attendance={attendance} />
            </ListingCell>
            <SharedCell rowSpan={spans.geoStatus}>
                <GeoStatusBadge status={attendance.geo_status} small />
            </SharedCell>
            <SharedCell rowSpan={spans.review}>
                <ReviewStatusBadge status={attendance.review_status} small />
            </SharedCell>
            <ListingCell className="text-right tabular-nums">
                {metersLabel(attendance.distance_from_venue_meters)}
            </ListingCell>
            <ListingCell className={stickyRightBodyCellClass}>
                <div className="flex justify-end">
                    <ReviewButton
                        attendanceId={attendance.id}
                        canReview={canReview}
                    />
                </div>
            </ListingCell>
        </TableRow>
    );
}

/** Cell that neighbouring rows share; only the first of them renders it. */
function SharedCell({
    rowSpan,
    className,
    children,
}: {
    rowSpan: RowSpan;
    className?: string;
    children: ReactNode;
}) {
    if (rowSpan === undefined) {
        return null;
    }

    return (
        <ListingCell rowSpan={rowSpan} className={className}>
            {children}
        </ListingCell>
    );
}

function CorrectedStatus({ attendance }: { attendance: ListedAttendance }) {
    const correctedStatus = attendance.corrected_attendance_status;

    if (!correctedStatus) {
        return <span className="text-muted-foreground">-</span>;
    }

    return <AttendanceStatusBadge status={correctedStatus} small />;
}

function ReviewButton({
    attendanceId,
    canReview,
}: {
    attendanceId: number;
    canReview: boolean;
}) {
    const { t } = useTranslation();
    const className = 'h-6 gap-1 px-2 text-[11px]';

    if (!canReview) {
        return (
            <Button
                size="sm"
                variant="outline"
                disabled
                title={t('No access')}
                className={className}
            >
                <Lock className="size-3.5" />
                {t('Review')}
            </Button>
        );
    }

    return (
        <Button asChild size="sm" className={className}>
            <Link href={showAttendance.url(attendanceId)}>
                <ClipboardCheck className="size-3.5" />
                {t('Review')}
            </Link>
        </Button>
    );
}
