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
} from '@/components/data-table/table-primitives';
import { MemberPhotoPreview } from '@/components/members/member-photo-preview';
import { Button } from '@/components/ui/button';
import { TableRow } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { flagReasonLabel, metersLabel } from '@/lib/external-coaching';
import {
    AttendanceStatusBadge,
    EntrySourceBadge,
    GeoStatusBadge,
    ReviewStatusBadge,
} from '../status-badges';
import type { AttendanceSpans } from './attendance-spans';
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
            <ListingCell column="select" className="print:hidden">
                <SelectionRowCheckbox
                    checked={isSelected}
                    onCheckedChange={onToggle}
                    label={t('Select attendance')}
                />
            </ListingCell>
            <ListingCell
                column="sno"
                className="text-center font-mono text-muted-foreground tabular-nums"
            >
                {serial}
            </ListingCell>
            <ListingCell
                column="date"
                className="font-medium whitespace-nowrap"
            >
                {formatDate(attendance.attendance_date)}
            </ListingCell>
            <SharedCell column="source" rowSpan={spans.source}>
                <EntrySourceBadge attendance={attendance} small />
            </SharedCell>
            <SharedCell column="photo" rowSpan={spans.member}>
                <div className="flex justify-center">
                    <MemberPhotoPreview
                        photoPath={member.photo_path}
                        name={member.full_name}
                    />
                </div>
            </SharedCell>
            <SharedCell
                column="member"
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
            <SharedCell column="coach" rowSpan={spans.coach}>
                <Link
                    href={showCoach.url(coach.id)}
                    className="block truncate font-medium text-primary hover:underline"
                >
                    {coach.name}
                </Link>
            </SharedCell>
            <SharedCell
                column="venue"
                rowSpan={spans.venue}
                className="truncate"
            >
                {attendance.training_venue.name}
            </SharedCell>
            <SharedCell
                column="sport"
                rowSpan={spans.sport}
                className="truncate"
            >
                {attendance.assignment?.sport?.name ?? '-'}
            </SharedCell>
            <SharedCell column="attendance" rowSpan={spans.attendance}>
                <AttendanceStatusBadge
                    status={attendance.attendance_status}
                    small
                />
            </SharedCell>
            <ListingCell column="corrected_status">
                <CorrectedStatus attendance={attendance} />
            </ListingCell>
            <SharedCell column="geo_status" rowSpan={spans.geoStatus}>
                <GeoStatusBadge status={attendance.geo_status} small />
            </SharedCell>
            <ListingCell column="flag_reason">
                {flagReasonLabel(attendance.flag_reason, t) || '-'}
            </ListingCell>
            <SharedCell column="review" rowSpan={spans.review}>
                <ReviewStatusBadge status={attendance.review_status} small />
            </SharedCell>
            <ListingCell column="distance" className="text-right tabular-nums">
                {metersLabel(attendance.distance_from_venue_meters)}
            </ListingCell>
            <ListingCell column="actions">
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
    column,
    rowSpan,
    className,
    children,
}: {
    column: string;
    rowSpan: RowSpan;
    className?: string;
    children: ReactNode;
}) {
    if (rowSpan === undefined) {
        return null;
    }

    return (
        <ListingCell column={column} rowSpan={rowSpan} className={className}>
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
