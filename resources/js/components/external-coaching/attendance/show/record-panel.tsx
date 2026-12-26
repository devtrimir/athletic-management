import { UserRound } from 'lucide-react';
import { show as showCoach } from '@/actions/App/Http/Controllers/ExternalCoachController';
import { show as showMember } from '@/actions/App/Http/Controllers/MemberController';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate, formatDateTime } from '@/lib/dates';
import { Detail } from './detail';
import { Panel } from './panel';
import type { AttendanceDetails } from './types';

export function RecordPanel({ attendance }: { attendance: AttendanceDetails }) {
    const { t } = useTranslation();
    const { member, external_coach: coach, training_venue: venue } = attendance;
    const correctedStatus = attendance.corrected_attendance_status;

    return (
        <Panel
            icon={UserRound}
            title={t('Attendance record')}
            description={
                <span className="block truncate">
                    {member.full_name} · {venue.name}
                </span>
            }
        >
            <dl className="grid gap-3 p-4 text-sm sm:grid-cols-2">
                <Detail
                    label={t('Member')}
                    value={member.full_name}
                    href={showMember.url(member.id)}
                />
                <Detail
                    label={t('External coach')}
                    value={coach.name}
                    href={showCoach.url(coach.id)}
                />
                <Detail
                    label={t('Date')}
                    value={formatDate(attendance.attendance_date)}
                />
                <Detail
                    label={t('Submitted at')}
                    value={formatDateTime(attendance.submitted_at, '-')}
                />
                <Detail
                    label={t('Sport')}
                    value={attendance.assignment?.sport?.name ?? '-'}
                />
                <Detail label={t('Venue')} value={venue.name} />
                <Detail
                    label={t('Coach submitted status')}
                    value={t(attendance.attendance_status)}
                />
                <Detail
                    label={t('Corrected status')}
                    value={correctedStatus ? t(correctedStatus) : '-'}
                />
            </dl>
        </Panel>
    );
}
