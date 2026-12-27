import { SerialCell } from '@/components/data-table/table-primitives';
import {
    AttendanceStatusBadge,
    GeoStatusBadge,
    ReviewStatusBadge,
} from '@/components/external-coaching/attendance/status-badges';
import { TableCell, TableRow } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { metersLabel } from '@/lib/external-coaching';
import { cn } from '@/lib/utils';
import { RecordsTable } from './records-table';
import type { AttendanceDay } from './types';

/** All records of the chosen month, also the rejected ones. */
export function MonthDays({
    label,
    days,
}: {
    /** Name of the month. */
    label: string;
    days: AttendanceDay[];
}) {
    const { t } = useTranslation();

    return (
        <section className="space-y-2">
            <h3 className="text-sm font-semibold">{label}</h3>
            <RecordsTable
                headings={[
                    t('Date'),
                    t('Status'),
                    t('External coach'),
                    t('Venue'),
                    t('Sport'),
                    t('Geo status'),
                    t('Distance'),
                    t('Review status'),
                ]}
                emptyText={t('No attendance records found.')}
            >
                {days.map((day, index) => (
                    <DayRow key={day.id} day={day} serial={index + 1} />
                ))}
            </RecordsTable>
        </section>
    );
}

function DayRow({ day, serial }: { day: AttendanceDay; serial: number }) {
    const { t } = useTranslation();
    const isRejected = day.review_status === 'rejected';
    const isCorrected = day.final_attendance_status !== day.attendance_status;

    return (
        // A rejected day does not count, so it stays in the background.
        <TableRow className={cn(isRejected && 'opacity-60')}>
            <SerialCell number={serial} />
            <TableCell>{formatDate(day.attendance_date)}</TableCell>
            <TableCell>
                <AttendanceStatusBadge status={day.final_attendance_status} />
                {isCorrected && (
                    <div className="mt-1 text-muted-foreground">
                        {t('Submitted as')} {t(day.attendance_status)}
                    </div>
                )}
            </TableCell>
            <TableCell>{day.external_coach?.name ?? '-'}</TableCell>
            <TableCell>{day.training_venue?.name ?? '-'}</TableCell>
            <TableCell>{day.sport?.name ?? '-'}</TableCell>
            <TableCell>
                <GeoStatusBadge status={day.geo_status} />
            </TableCell>
            <TableCell className="tabular-nums">
                {metersLabel(day.distance_from_venue_meters)}
            </TableCell>
            <TableCell>
                <ReviewStatusBadge status={day.review_status} />
            </TableCell>
        </TableRow>
    );
}
