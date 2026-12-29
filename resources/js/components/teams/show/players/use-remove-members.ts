import { router } from '@inertiajs/react';
import { useState } from 'react';
import {
    bulkDestroy,
    destroy,
    store,
} from '@/actions/App/Http/Controllers/TeamMemberController';
import { useTranslation } from '@/hooks/use-translation';
import { todayIsoDate } from '@/lib/dates';
import { toast } from '@/lib/toast';
import type { RosterMember, TeamMemberRow } from '../types';
import type { PlayersTabState } from './use-players-tab';

type MemberRow = TeamMemberRow & { member: RosterMember };

function hasMember(row: TeamMemberRow): row is MemberRow {
    return row.member !== null;
}

/** State for removing players from the session, with Undo in the toast. */
export function useRemoveMembers(
    teamId: number,
    sessionId: number | null,
    { selection, showMembers }: PlayersTabState,
) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const [rows, setRows] = useState<MemberRow[]>([]);
    const [leftOn, setLeftOn] = useState(todayIsoDate);
    const [reason, setReason] = useState('');
    const [errors, setErrors] = useState<Record<string, string>>({});
    const canSubmit = leftOn !== '' && reason.trim() !== '';

    function start(rowsToRemove: TeamMemberRow[]) {
        setRows(rowsToRemove.filter(hasMember));
        setLeftOn(todayIsoDate());
        setReason('');
        setErrors({});
        setOpen(true);
    }

    function cancel() {
        setOpen(false);
        setRows([]);
        setReason('');
    }

    function restore(removedRows: MemberRow[]) {
        let toastShown = false;

        // Each row keeps its own role and dates, so each needs its own request.
        removedRows.forEach((row) => {
            router.post(
                store.url(teamId),
                {
                    member_ids: [String(row.member.id)],
                    session_id: String(sessionId || (row.session?.id ?? '')),
                    role: row.role ?? 'PLAYER',
                    joined_on: row.joined_on ?? '',
                    left_on: row.left_on ?? '',
                },
                {
                    preserveScroll: true,
                    onSuccess: () => {
                        showMembers(removedRows.map(({ member }) => member.id));

                        if (!toastShown) {
                            toastShown = true;
                            toast.success(t('Members restored to team.'));
                        }
                    },
                },
            );
        });
    }

    function showUndoToast(removedRows: MemberRow[]) {
        const message =
            removedRows.length > 1
                ? t(':count members removed from team.').replace(
                      ':count',
                      String(removedRows.length),
                  )
                : t(':name removed from team.').replace(
                      ':name',
                      removedRows[0].member.full_name,
                  );

        toast.success(message, {
            action: {
                label: t('Undo'),
                onClick: () => restore(removedRows),
            },
        });
    }

    function submit() {
        if (rows.length === 0 || !canSubmit) {
            return;
        }

        const memberIds = rows.map(({ member }) => member.id);
        const payload = { session_id: sessionId, left_on: leftOn, reason };

        if (memberIds.length === 1) {
            router.delete(destroy.url([teamId, memberIds[0]]), {
                data: payload,
                preserveScroll: true,
                onError: setErrors,
                onSuccess: () => {
                    selection.remove(memberIds[0]);
                    showUndoToast(rows);
                    cancel();
                },
            });

            return;
        }

        router.delete(bulkDestroy.url(teamId), {
            data: { ...payload, member_ids: memberIds },
            preserveScroll: true,
            onError: setErrors,
            onSuccess: () => {
                selection.clear();
                showUndoToast(rows);
                cancel();
            },
        });
    }

    return {
        open,
        names: rows.map(({ member }) => member.full_name),
        leftOn,
        setLeftOn,
        reason,
        setReason,
        errors,
        canSubmit,
        start,
        cancel,
        submit,
    };
}

export type RemoveMembers = ReturnType<typeof useRemoveMembers>;
