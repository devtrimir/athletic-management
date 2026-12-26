import { Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, ClipboardCheck } from 'lucide-react';
import {
    index,
    show,
} from '@/actions/App/Http/Controllers/ExternalTrainingAttendanceController';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import {
    AttendanceStatusBadge,
    GeoStatusBadge,
    ReviewStatusBadge,
} from '../status-badges';
import type { AttendanceDetails, PendingQueue } from './types';

export function ReviewHeader({
    attendance,
    queue,
}: {
    attendance: AttendanceDetails;
    queue: PendingQueue;
}) {
    const { t } = useTranslation();

    return (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs font-medium tracking-normal text-muted-foreground uppercase">
                    <ClipboardCheck className="size-3.5" />
                    {t('External training attendance')}
                </div>
                <h1 className="mt-1 text-xl font-semibold tracking-tight">
                    {t('Review attendance')}
                </h1>
                <StatusBadges attendance={attendance} />
            </div>
            <div className="flex flex-wrap items-center gap-2">
                {queue.next_id !== null && (
                    <Button asChild>
                        <Link href={show.url(queue.next_id)}>
                            {t('Next to review')}
                            <Badge
                                variant="secondary"
                                className="px-1.5 py-0 text-[10px]"
                            >
                                {queue.pending_count}
                            </Badge>
                            <ArrowRight className="size-4" />
                        </Link>
                    </Button>
                )}
                <Button asChild variant="outline">
                    <Link href={index.url()}>
                        <ArrowLeft className="size-4" />
                        {t('Back')}
                    </Link>
                </Button>
            </div>
        </div>
    );
}

function StatusBadges({ attendance }: { attendance: AttendanceDetails }) {
    const { t } = useTranslation();
    const correctedStatus = attendance.corrected_attendance_status;

    return (
        <div className="mt-2 flex flex-wrap gap-2">
            <AttendanceStatusBadge status={attendance.attendance_status} />
            {attendance.review_status === 'corrected' && correctedStatus && (
                <AttendanceStatusBadge
                    status={correctedStatus}
                    prefix={t('Corrected to')}
                />
            )}
            <GeoStatusBadge status={attendance.geo_status} />
            <ReviewStatusBadge status={attendance.review_status} />
        </div>
    );
}
