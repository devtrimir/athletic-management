import { router } from '@inertiajs/react';
import { ArchiveRestore } from 'lucide-react';
import { activate } from '@/actions/App/Http/Controllers/TeamSessionStatusController';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { IdSelection } from '@/hooks/use-id-selection';
import { useTranslation } from '@/hooks/use-translation';
import type { RankOption } from '@/lib/ranks';
import { toast } from '@/lib/toast';
import { firstErrorMessage } from '../helpers';
import type { TeamMemberRow } from '../types';
import { RemovedPlayersTable } from './removed-players-table';

/** Players removed from the session, who can be restored to the roster. */
export function RemovedPlayers({
    teamId,
    sessionId,
    rows,
    totalCount,
    selection,
    ranks,
    onEdit,
}: {
    teamId: number;
    sessionId: number | null;
    rows: TeamMemberRow[];
    totalCount: number;
    selection: IdSelection;
    ranks: RankOption[];
    onEdit: (row: TeamMemberRow) => void;
}) {
    const { t } = useTranslation();
    const selectableIds = rows.flatMap(({ member }) =>
        member && !member.is_deleted ? member.id : [],
    );
    const selectedCount = selection.ids.size;

    function restoreSelected() {
        if (!sessionId) {
            return;
        }

        router.patch(
            activate.url(teamId),
            {
                session_id: String(sessionId),
                restore_member_ids: Array.from(selection.ids, String),
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    selection.clear();
                    toast.success(t('Selected players restored to roster.'));
                },
                onError: (errors) => {
                    toast.error(
                        firstErrorMessage(errors) ??
                            t('Unable to restore selected players.'),
                    );
                },
            },
        );
    }

    return (
        <div className="overflow-x-auto rounded-2xl border bg-card p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h3 className="text-sm font-semibold">
                        {t('Removed roster')}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                        {t('Players removed from the selected session')}
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    {selectedCount > 0 && (
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={selection.clear}
                        >
                            {t('Deselect all')}
                        </Button>
                    )}
                    {selectableIds.length > 0 && (
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => selection.toggleAll(selectableIds)}
                        >
                            {t('Select all')}
                        </Button>
                    )}
                    {selectedCount > 0 && (
                        <Button
                            type="button"
                            size="sm"
                            onClick={restoreSelected}
                        >
                            <ArchiveRestore className="mr-1.5 h-4 w-4" />
                            {t('Restore selected (:count)').replace(
                                ':count',
                                String(selectedCount),
                            )}
                        </Button>
                    )}
                    <Badge variant="outline">{totalCount}</Badge>
                </div>
            </div>
            <RemovedPlayersTable
                rows={rows}
                selectableIds={selectableIds}
                selection={selection}
                ranks={ranks}
                onEdit={onEdit}
            />
        </div>
    );
}
