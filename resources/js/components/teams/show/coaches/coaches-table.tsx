import { Info } from 'lucide-react';
import { show } from '@/actions/App/Http/Controllers/CoachController';
import {
    SerialCell,
    SerialHead,
} from '@/components/data-table/table-primitives';
import { ProfileLink } from '@/components/shared/profile-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { headerCheckedState } from '@/hooks/use-id-selection';
import type { IdSelection } from '@/hooks/use-id-selection';
import { useTranslation } from '@/hooks/use-translation';
import { coachRoleLabel } from '@/lib/coach';
import { PlayerCoachTag } from '../player-coach-tag';
import type { CoachAssignmentRow } from '../types';

type Coach = NonNullable<CoachAssignmentRow['coach']>;

type RowActions = {
    selection: IdSelection;
    onQuickView: (coachId: number) => void;
    onRemove: (coach: Coach) => void;
};

export function CoachesTable({
    rows,
    ...actions
}: RowActions & { rows: CoachAssignmentRow[] }) {
    const { t } = useTranslation();
    const { selection } = actions;
    const selectableIds = rows.flatMap((row) => row.coach?.id ?? []);

    return (
        <div className="overflow-x-auto rounded-2xl border bg-card p-4 shadow-sm">
            <div className="min-w-[840px]">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted/40">
                            <TableHead className="w-10">
                                <Checkbox
                                    checked={headerCheckedState(
                                        selectableIds,
                                        selection.ids,
                                    )}
                                    onCheckedChange={() =>
                                        selection.toggleAll(selectableIds)
                                    }
                                    aria-label={t('Select all')}
                                />
                            </TableHead>
                            <SerialHead />
                            <TableHead>{t('Name')}</TableHead>
                            <TableHead className="hidden sm:table-cell">
                                {t('PNO')}
                            </TableHead>
                            <TableHead>{t('Role')}</TableHead>
                            <TableHead className="min-w-44">
                                {t('Event / Weight')}
                            </TableHead>
                            <TableHead className="hidden md:table-cell">
                                {t('Assigned on')}
                            </TableHead>
                            <TableHead className="hidden lg:table-cell">
                                {t('Session')}
                            </TableHead>
                            <TableHead />
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {rows.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={9}
                                    className="text-center text-muted-foreground"
                                >
                                    {t('No coaches in this team.')}
                                </TableCell>
                            </TableRow>
                        ) : (
                            rows.map((row, index) => (
                                <CoachRow
                                    key={row.id}
                                    row={row}
                                    index={index}
                                    {...actions}
                                />
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}

function CoachRow({
    row,
    index,
    selection,
    onQuickView,
    onRemove,
}: RowActions & { row: CoachAssignmentRow; index: number }) {
    const { t } = useTranslation();
    const { coach } = row;
    const isSelected = coach !== null && selection.ids.has(coach.id);

    return (
        <TableRow
            style={{ animationDelay: `${index * 20}ms` }}
            className="animate-in transition-all duration-200 fade-in-0 hover:-translate-y-0.5"
            data-state={isSelected ? 'selected' : undefined}
        >
            <TableCell>
                <Checkbox
                    checked={isSelected}
                    onCheckedChange={() => coach && selection.toggle(coach.id)}
                    disabled={!coach}
                    aria-label={coach?.full_name}
                />
            </TableCell>
            <SerialCell number={index + 1} />
            <TableCell className="font-medium">
                <div className="flex items-center gap-2">
                    {coach && (
                        <ProfileLink href={show.url(coach.id)}>
                            {coach.full_name}
                        </ProfileLink>
                    )}
                    {row.is_player_coach && <PlayerCoachTag />}
                </div>
            </TableCell>
            <TableCell className="hidden font-mono text-sm sm:table-cell">
                {coach?.pno && (
                    <ProfileLink href={show.url(coach.id)}>
                        {coach.pno}
                    </ProfileLink>
                )}
            </TableCell>
            <TableCell>{coachRoleLabel(row.role, t)}</TableCell>
            <TableCell className="min-w-44">
                <SportProfile profile={coach?.sport_profile ?? null} />
            </TableCell>
            <TableCell className="hidden md:table-cell">
                {row.assigned_at}
            </TableCell>
            <TableCell className="hidden lg:table-cell">
                {row.session?.name}
            </TableCell>
            <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1">
                    <Button
                        variant="ghost"
                        size="icon"
                        title={t('Quick info')}
                        onClick={() => coach && onQuickView(coach.id)}
                        disabled={!coach}
                    >
                        <Info className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => coach && onRemove(coach)}
                        disabled={!coach}
                    >
                        {t('Remove')}
                    </Button>
                </div>
            </TableCell>
        </TableRow>
    );
}

function SportProfile({ profile }: { profile: Coach['sport_profile'] }) {
    const { t } = useTranslation();

    if (!profile) {
        return <span className="text-sm text-muted-foreground">—</span>;
    }

    return (
        <div className="space-y-0.5">
            {profile.sport_event && (
                <div className="text-sm font-medium">{profile.sport_event}</div>
            )}
            {profile.level && (
                <div className="text-xs text-muted-foreground">
                    {`${t('Level')}: ${profile.level}`}
                </div>
            )}
        </div>
    );
}
