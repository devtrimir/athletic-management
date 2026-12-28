import { CalendarDays } from 'lucide-react';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate, formatTimeRange } from '@/lib/dates';
import { athleteStatusBadgeClass } from '@/lib/external-coaching';
import { statusLabel } from '@/lib/service-status';
import { Tag } from '../portal/tag';
import type { DashboardAssignment } from './types';

/** An athlete with their training; the children are the buttons. */
export function AssignmentRow({
    assignment,
    children,
}: {
    assignment: DashboardAssignment;
    children: ReactNode;
}) {
    return (
        <article className="grid gap-4 px-4 py-4 sm:px-5 xl:grid-cols-[minmax(0,1fr)_minmax(260px,340px)_auto] xl:items-center">
            <AssignedAthlete assignment={assignment} />
            <AssignmentSchedule assignment={assignment} />
            {children}
        </article>
    );
}

function AssignedAthlete({ assignment }: { assignment: DashboardAssignment }) {
    const { t } = useTranslation();
    const { member, sport, training_venue: venue } = assignment;

    return (
        <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
                <h3 className="min-w-0 truncate font-medium">
                    {member.full_name}
                </h3>
                <Badge
                    variant="outline"
                    className={athleteStatusBadgeClass(
                        member.current_status ?? 'unknown',
                    )}
                >
                    {statusLabel(member.current_status, t) ||
                        t('Unknown status')}
                </Badge>
            </div>
            <div className="mt-1 text-sm text-muted-foreground">
                {member.pno ?? t('No PNO')}
            </div>
            <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
                <Tag>{sport.name}</Tag>
                <Tag>{venue.name}</Tag>
            </div>
        </div>
    );
}

function AssignmentSchedule({
    assignment,
}: {
    assignment: DashboardAssignment;
}) {
    const time = formatTimeRange(
        assignment.training_start_time,
        assignment.training_end_time,
    );

    return (
        <div className="flex min-w-0 items-start gap-2 text-sm text-muted-foreground xl:justify-end xl:text-right">
            <CalendarDays className="mt-0.5 size-4 shrink-0" />
            <div className="min-w-0">
                <div className="leading-snug break-words whitespace-normal">
                    {`${formatDate(assignment.start_date)} - ${formatDate(assignment.end_date)}`}
                </div>
                {time && <div className="text-xs">{time}</div>}
            </div>
        </div>
    );
}
