import { Head } from '@inertiajs/react';
import { LocationPanel } from '@/components/external-coaching/attendance/show/location-panel';
import { PhotoPanel } from '@/components/external-coaching/attendance/show/photo-panel';
import { RecordPanel } from '@/components/external-coaching/attendance/show/record-panel';
import { RemarksPanel } from '@/components/external-coaching/attendance/show/remarks-panel';
import { ReviewHeader } from '@/components/external-coaching/attendance/show/review-header';
import { ReviewPanel } from '@/components/external-coaching/attendance/show/review-panel';
import type {
    AttendanceDetails,
    PendingQueue,
} from '@/components/external-coaching/attendance/show/types';
import { useTranslation } from '@/hooks/use-translation';

export default function ExternalTrainingAttendanceShow({
    attendance,
    queue,
    reviewActions,
    attendanceStatuses,
}: {
    attendance: AttendanceDetails;
    queue: PendingQueue;
    reviewActions: string[];
    attendanceStatuses: string[];
}) {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('Review attendance')} />

            <div className="space-y-5 py-4 sm:py-6">
                <ReviewHeader attendance={attendance} queue={queue} />

                <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_400px]">
                    <div className="grid gap-4 lg:grid-cols-2">
                        <RecordPanel attendance={attendance} />
                        <LocationPanel attendance={attendance} />
                        <PhotoPanel attendance={attendance} />
                        <RemarksPanel attendance={attendance} />
                    </div>

                    <ReviewPanel
                        attendance={attendance}
                        reviewActions={reviewActions}
                        attendanceStatuses={attendanceStatuses}
                        hasNext={queue.next_id !== null}
                    />
                </div>
            </div>
        </>
    );
}
