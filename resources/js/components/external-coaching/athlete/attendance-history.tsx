import { ClipboardCheck } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import { AttendanceRecord } from './attendance-record';
import { HistoryPanel } from './history-panel';
import { AttentionAndLastStats, MonthFilter, MonthStat } from './month-filter';
import { attendanceNeedsAttention } from './needs-attention';
import type { AthleteAttendance, MonthFilters } from './types';
import { useSelectedMonth } from './use-selected-month';

export function AttendanceHistory({
    attendances: allAttendances,
    filters,
}: {
    /** Newest first. */
    attendances: AthleteAttendance[];
    filters: MonthFilters;
}) {
    const { t } = useTranslation();
    const [month, selectMonth] = useSelectedMonth(filters.month);
    const attendances = allAttendances.filter(({ attendance_date }) =>
        attendance_date.startsWith(month),
    );
    const present = attendances.filter(
        ({ final_attendance_status }) => final_attendance_status === 'present',
    );

    return (
        <section className="grid min-w-0 gap-3">
            <MonthFilter
                months={filters.months}
                selected={month}
                onSelect={selectMonth}
            >
                <MonthStat label={t('Marked')} value={attendances.length} />
                <MonthStat label={t('Present')} value={present.length} />
                <AttentionAndLastStats
                    attention={
                        attendances.filter(attendanceNeedsAttention).length
                    }
                    lastDate={attendances[0]?.attendance_date}
                />
            </MonthFilter>

            <HistoryPanel
                title={t('Attendance timeline')}
                description={t(
                    'Review status, location check, and coach notes for recent training days.',
                )}
                emptyIcon={ClipboardCheck}
                emptyTitle={t('No attendance submitted')}
            >
                {attendances.map((attendance) => (
                    <AttendanceRecord
                        key={attendance.id}
                        attendance={attendance}
                    />
                ))}
            </HistoryPanel>
        </section>
    );
}
