import { Link } from '@inertiajs/react';
import { playerAssignments } from '@/actions/App/Http/Controllers/ExternalCoachController';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import { COLUMN_LABELS } from './describe-assignment';
import type { AssignmentDescription } from './describe-assignment';
import { DetailTable } from './detail-table';

/** In the order of COLUMN_LABELS. */
const COLUMN_WIDTHS = [
    'w-[72px]',
    'w-[260px]',
    'min-w-[300px]',
    'w-[300px]',
    'w-[360px]',
];

const CELL_CLASS = 'border p-3 text-xs';

export function AssignmentsTable({
    coachId,
    assignments,
    firstSerial,
}: {
    coachId: number;
    assignments: AssignmentDescription[];
    /** The numbers go on from the page before. */
    firstSerial: number;
}) {
    const { t } = useTranslation();

    return (
        <div className="overflow-hidden rounded-lg border">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[1280px] border-collapse text-sm">
                    <thead className="bg-muted/40">
                        <tr>
                            {COLUMN_LABELS.map((label, index) => (
                                <th
                                    key={label}
                                    className={cn(
                                        CELL_CLASS,
                                        'text-left font-semibold',
                                        COLUMN_WIDTHS[index],
                                    )}
                                >
                                    {t(label)}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {assignments.map((assignment, index) => (
                            <AssignmentRow
                                key={assignment.id}
                                coachId={coachId}
                                assignment={assignment}
                                serial={firstSerial + index}
                            />
                        ))}
                        {assignments.length === 0 && (
                            <tr>
                                <td
                                    colSpan={COLUMN_LABELS.length}
                                    className="border p-4 text-center text-muted-foreground"
                                >
                                    {t('No assignments found.')}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

function AssignmentRow({
    coachId,
    assignment,
    serial,
}: {
    coachId: number;
    assignment: AssignmentDescription;
    serial: number;
}) {
    return (
        <tr className="border-t align-top">
            <td className={CELL_CLASS}>
                <span className="font-medium">{serial}</span>
            </td>
            <td className={CELL_CLASS}>
                <DetailTable
                    rows={assignment.player}
                    labelWidth="w-[90px]"
                    renderValue={({ key, value }) =>
                        key === 'name' ? (
                            <PlayerName
                                coachId={coachId}
                                memberId={assignment.memberId}
                                name={value}
                            />
                        ) : (
                            value
                        )
                    }
                />
            </td>
            <td className={CELL_CLASS}>
                <DetailTable
                    rows={assignment.training}
                    labelWidth="w-[130px]"
                />
            </td>
            <td className={CELL_CLASS}>
                <DetailTable
                    rows={assignment.status}
                    labelWidth="w-[150px]"
                    renderValue={({ key, value }) => (
                        <StatusBadge
                            filled={
                                key === 'active-now' && assignment.isActiveNow
                            }
                        >
                            {value}
                        </StatusBadge>
                    )}
                />
            </td>
            <td className={CELL_CLASS}>
                <DetailTable
                    rows={assignment.timeline}
                    labelWidth="w-[130px]"
                />
            </td>
        </tr>
    );
}

function StatusBadge({
    filled,
    children,
}: {
    filled: boolean;
    children: string;
}) {
    return <Badge variant={filled ? 'default' : 'outline'}>{children}</Badge>;
}

/** Links to the assignments this player has with the coach. */
function PlayerName({
    coachId,
    memberId,
    name,
}: {
    coachId: number;
    memberId: number | undefined;
    name: string;
}) {
    if (memberId === undefined) {
        return <span className="font-bold">{name}</span>;
    }

    return (
        <Link
            href={playerAssignments.url({
                externalCoach: coachId,
                member: memberId,
            })}
            className="font-bold text-primary underline"
        >
            {name}
        </Link>
    );
}
