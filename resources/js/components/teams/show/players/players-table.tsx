import { SerialHead } from '@/components/data-table/table-primitives';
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
import type { RankOption } from '@/lib/ranks';
import type { TeamMemberRow } from '../types';
import { PlayerRow } from './player-row';

/** In the current session an empty or zero date means the player has not left. */
function leftOnDate(
    row: TeamMemberRow,
    currentSessionId: number | null,
): string {
    const leftOn = row.left_on ?? '';
    const isCurrentSession =
        currentSessionId !== null && row.session?.id === currentSessionId;

    if (
        isCurrentSession &&
        (!leftOn.trim() || leftOn.trim().startsWith('0000-00-00'))
    ) {
        return '';
    }

    return leftOn;
}

export function PlayersTable({
    rows,
    currentSessionId,
    selection,
    highlightedIds,
    ranks,
    onQuickView,
    onEdit,
    onRemove,
}: {
    rows: TeamMemberRow[];
    currentSessionId: number | null;
    selection: IdSelection;
    highlightedIds: Set<number>;
    ranks: RankOption[];
    onQuickView: (memberId: number) => void;
    onEdit: (row: TeamMemberRow) => void;
    onRemove: (row: TeamMemberRow) => void;
}) {
    const { t } = useTranslation();
    const selectableIds = rows.flatMap((row) => row.member?.id ?? []);
    const showLeftOn = rows.some(
        (row) => leftOnDate(row, currentSessionId).trim() !== '',
    );

    return (
        <div className="overflow-x-auto rounded-2xl border bg-card p-4 shadow-sm">
            <div className="min-w-[1120px]">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted/70">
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
                            <TableHead className="min-w-56">
                                {t('Event / Weight / Position')}
                            </TableHead>
                            <TableHead className="hidden lg:table-cell">
                                {t('Posting')}
                            </TableHead>
                            <TableHead className="hidden lg:table-cell">
                                {t('Phone')}
                            </TableHead>
                            <TableHead className="hidden xl:table-cell">
                                {t('Status')}
                            </TableHead>
                            <TableHead className="hidden lg:table-cell">
                                {t('Session')}
                            </TableHead>
                            <TableHead className="hidden md:table-cell">
                                {t('Joined on')}
                            </TableHead>
                            {showLeftOn && (
                                <TableHead className="hidden lg:table-cell">
                                    {t('Left on')}
                                </TableHead>
                            )}
                            <TableHead />
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {rows.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={12}
                                    className="text-center text-muted-foreground"
                                >
                                    {t('No members in this team.')}
                                </TableCell>
                            </TableRow>
                        ) : (
                            rows.map((row, index) => (
                                <PlayerRow
                                    key={row.id}
                                    row={row}
                                    index={index}
                                    leftOn={
                                        showLeftOn
                                            ? leftOnDate(row, currentSessionId)
                                            : null
                                    }
                                    selection={selection}
                                    isHighlighted={
                                        row.member !== null &&
                                        highlightedIds.has(row.member.id)
                                    }
                                    ranks={ranks}
                                    onQuickView={onQuickView}
                                    onEdit={onEdit}
                                    onRemove={onRemove}
                                />
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
