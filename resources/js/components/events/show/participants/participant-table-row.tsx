import { GraduationCap, Medal, Pencil } from 'lucide-react';
import type { ComponentProps } from 'react';
import { ColorIcon } from '@/components/shared/color-icon';
import { MedalBadge } from '@/components/shared/medal-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TableCell, TableRow } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import { RecordButton } from '../record/record-button';
import type { ParticipationMember } from '../types';
import { ActionButton, ParticipantRowActions } from './participant-row-actions';
import type { ParticipantRowActionsProps } from './participant-row-actions';

export function ParticipantTableRow({
    serial,
    ...actions
}: { serial: number } & ParticipantRowActionsProps) {
    const { member, resultRowSpan } = actions.row;

    return (
        <TableRow className="border-slate-200 dark:border-slate-800">
            <Cell className="text-center text-xs text-muted-foreground tabular-nums">
                {serial}
            </Cell>
            <Cell>
                <Participant member={member} />
            </Cell>
            {resultRowSpan > 0 && <ResultCells {...actions} />}
            <TableCell className="py-2 text-right">
                <ParticipantRowActions {...actions} />
            </TableCell>
        </TableRow>
    );
}

/** The result: of one athlete, or of the whole team across the rows of its players. */
function ResultCells({ row, onEdit, onRecord }: ParticipantRowActionsProps) {
    const { result, resultRowSpan } = row;
    const { achievement } = result;
    const cell = {
        rowSpan: resultRowSpan,
        // Beside the first player, so a large team does not hide it further down.
        className: cn(resultRowSpan > 1 && 'align-top'),
    };
    const empty = <span className="text-muted-foreground">—</span>;

    return (
        <>
            <Cell
                {...cell}
                className={cn(cell.className, 'text-center tabular-nums')}
            >
                {result.position ?? empty}
            </Cell>
            <Cell {...cell}>
                <MedalControl
                    medal={achievement?.medal_type}
                    onClick={() => onEdit(row)}
                />
            </Cell>
            <Cell {...cell}>
                {achievement?.medal_type ? (
                    <RecordButton
                        record={result.event_record}
                        onClick={() => onRecord(row)}
                    />
                ) : (
                    empty
                )}
            </Cell>
            <Cell
                {...cell}
                className={cn(
                    cell.className,
                    'max-w-[260px] text-sm text-muted-foreground',
                )}
            >
                <span className="line-clamp-2">
                    {achievement?.remarks || '—'}
                </span>
            </Cell>
        </>
    );
}

/** The only place that opens the medal form: to add a medal, or to change the one shown. */
function MedalControl({
    medal,
    onClick,
}: {
    medal: string | null | undefined;
    onClick: () => void;
}) {
    const { t } = useTranslation();

    if (!medal) {
        return (
            <Button
                variant="outline"
                size="sm"
                className="h-7 px-2 text-xs"
                onClick={onClick}
            >
                <ColorIcon icon={Medal} className="size-3.5" />
                {t('Add medal')}
            </Button>
        );
    }

    return (
        <div className="flex items-center justify-between gap-2">
            <MedalBadge medal={medal} />
            <ActionButton
                label={t('Edit medal')}
                className="h-7 w-7"
                onClick={onClick}
            >
                <Pencil className="h-3.5 w-3.5" />
            </ActionButton>
        </div>
    );
}

function Cell({ className, ...props }: ComponentProps<typeof TableCell>) {
    return (
        <TableCell
            className={cn(
                'border-r border-slate-200 py-2 dark:border-slate-800',
                className,
            )}
            {...props}
        />
    );
}

function Participant({ member }: { member: ParticipationMember }) {
    const { t } = useTranslation();
    const { full_name, pno, is_coach, sport_profile } = member;
    const profile = [
        { label: 'Event / discipline', value: sport_profile?.sport_event },
        { label: 'Role', value: sport_profile?.role },
        { label: 'Position', value: sport_profile?.position },
    ]
        .filter(({ value }) => value)
        .map(({ label, value }) => `${t(label)}: ${value}`);

    return (
        <div className="flex items-start gap-2">
            <Photo member={member} />
            <div>
                <div className="flex items-center gap-1.5">
                    <span className="text-sm font-medium">{full_name}</span>
                    {is_coach && (
                        <Badge
                            variant="outline"
                            className="border-amber-300 bg-amber-50 text-[11px] font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
                        >
                            <GraduationCap className="mr-1 inline h-3 w-3" />
                            {t('Coach')}
                        </Badge>
                    )}
                </div>
                {profile.length > 0 && (
                    <p className="max-w-80 text-xs text-muted-foreground">
                        {profile.join(' · ')}
                    </p>
                )}
                {pno && (
                    <p className="text-xs text-muted-foreground">
                        {t('PNO')}: {pno}
                    </p>
                )}
            </div>
        </div>
    );
}

function Photo({
    member: { full_name, photo_path },
}: {
    member: ParticipationMember;
}) {
    if (photo_path) {
        return (
            <img
                src={`/storage/${photo_path}`}
                alt={full_name}
                className="mt-0.5 h-8 w-8 rounded-full border object-cover"
            />
        );
    }

    return (
        <span className="mt-0.5 inline-flex h-8 w-8 items-center justify-center rounded-full border bg-slate-100 text-xs font-semibold text-slate-500">
            {full_name.slice(0, 1).toUpperCase()}
        </span>
    );
}
