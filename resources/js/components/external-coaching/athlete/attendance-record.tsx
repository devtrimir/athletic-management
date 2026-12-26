import { useTranslation } from '@/hooks/use-translation';
import { formatDate, formatDateTime } from '@/lib/dates';
import { AttendanceStatusBadge } from '../attendance/status-badges';
import { ReviewBadge } from '../portal/review-badge';
import { ReviewRemarks } from '../portal/review-remarks';
import { LocationCheckBadge } from './location-check-badge';
import type { AthleteAttendance } from './types';

export function AttendanceRecord({
    attendance,
}: {
    attendance: AthleteAttendance;
}) {
    const { t } = useTranslation();
    const {
        attendance_status: submittedStatus,
        final_attendance_status: finalStatus,
        coach_remarks: coachRemarks,
        review_remarks: reviewRemarks,
    } = attendance;

    return (
        <article className="grid gap-3 px-4 py-4 sm:grid-cols-[132px_minmax(0,1fr)] sm:px-5">
            <div className="min-w-0">
                <div className="text-sm font-semibold">
                    {formatDate(attendance.attendance_date)}
                </div>
                <div className="mt-1 text-xs text-muted-foreground">
                    {formatDateTime(attendance.submitted_at, '', {
                        withYear: false,
                    })}
                </div>
            </div>

            <div className="grid min-w-0 gap-3">
                <div className="flex flex-wrap items-center gap-2">
                    <AttendanceStatusBadge status={finalStatus} />
                    <ReviewBadge status={attendance.review_status} />
                    {finalStatus !== submittedStatus && (
                        <span className="text-xs text-muted-foreground">
                            {t('Submitted as')} {t(submittedStatus)}
                        </span>
                    )}
                    <LocationCheckBadge status={attendance.geo_status} />
                </div>

                {(coachRemarks || reviewRemarks) && (
                    <div className="grid gap-2">
                        {coachRemarks && (
                            <p className="text-sm text-muted-foreground">
                                {coachRemarks}
                            </p>
                        )}
                        <ReviewRemarks remarks={reviewRemarks} />
                    </div>
                )}
            </div>
        </article>
    );
}
