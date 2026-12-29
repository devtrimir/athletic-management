import { Link } from '@inertiajs/react';
import { ArrowLeft, ClipboardCheck, TrendingUp, UserRound } from 'lucide-react';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { athleteStatusBadgeClass } from '@/lib/external-coaching';
import { playerCategoryLabel } from '@/lib/player-category';
import { statusLabel } from '@/lib/service-status';
import { dashboard } from '@/routes/external-coach';
import { index as attendanceForm } from '@/routes/external-coach/attendance';
import { index as performanceForm } from '@/routes/external-coach/performance';
import { Tag } from '../portal/tag';
import type { Athlete, AthleteAssignment } from './types';

/** Who the athlete is and what the coach can do for them; the children are the tabs below. */
export function AthleteHeader({
    athlete,
    assignment,
    readOnly,
    children,
}: {
    athlete: Athlete;
    assignment?: AthleteAssignment;
    readOnly: boolean;
    children: ReactNode;
}) {
    const { t } = useTranslation();

    return (
        <header className="overflow-hidden rounded-lg border bg-card shadow-sm">
            <div className="flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-5">
                <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs font-medium tracking-normal text-muted-foreground uppercase">
                        <UserRound className="size-3.5" />
                        {t('Assigned athlete')}
                    </div>
                    <h1 className="mt-1 truncate text-xl font-semibold tracking-tight">
                        {athlete.full_name}
                    </h1>
                    <AthleteTags athlete={athlete} />
                    {assignment && <AssignmentTags assignment={assignment} />}
                </div>

                <HeaderActions
                    assignmentId={readOnly ? undefined : assignment?.id}
                />
            </div>
            {children}
        </header>
    );
}

function AthleteTags({ athlete }: { athlete: Athlete }) {
    const { t } = useTranslation();

    return (
        <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
            {athlete.pno && <Tag>{athlete.pno}</Tag>}
            {athlete.current_status && (
                <Badge
                    variant="outline"
                    className={athleteStatusBadgeClass(athlete.current_status)}
                >
                    {statusLabel(athlete.current_status, t)}
                </Badge>
            )}
            {athlete.player_level && <Tag>{t(athlete.player_level)}</Tag>}
            {athlete.player_category && (
                <Tag>{playerCategoryLabel(athlete.player_category, t)}</Tag>
            )}
        </div>
    );
}

function AssignmentTags({ assignment }: { assignment: AthleteAssignment }) {
    return (
        <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
            <Tag className="bg-muted/30">{assignment.sport.name}</Tag>
            <Tag className="bg-muted/30">{assignment.training_venue.name}</Tag>
            <Tag className="bg-muted/30">
                {formatDate(assignment.start_date)} -{' '}
                {formatDate(assignment.end_date)}
            </Tag>
        </div>
    );
}

/** Without an assignment the coach can only go back to the dashboard. */
function HeaderActions({ assignmentId }: { assignmentId?: number }) {
    const { t } = useTranslation();
    const query = { assignment: assignmentId };

    return (
        <div className="grid gap-2 sm:flex sm:shrink-0 sm:justify-end">
            <Button asChild variant="outline" className="w-full sm:w-auto">
                <Link href={dashboard.url()}>
                    <ArrowLeft className="size-4" />
                    {t('Dashboard')}
                </Link>
            </Button>
            {assignmentId && (
                <>
                    <Button
                        asChild
                        variant="outline"
                        className="w-full sm:w-auto"
                    >
                        <Link href={performanceForm.url({ query })}>
                            <TrendingUp className="size-4" />
                            {t('Update')}
                        </Link>
                    </Button>
                    <Button asChild className="w-full sm:w-auto">
                        <Link href={attendanceForm.url({ query })}>
                            <ClipboardCheck className="size-4" />
                            {t('Mark')}
                        </Link>
                    </Button>
                </>
            )}
        </div>
    );
}
