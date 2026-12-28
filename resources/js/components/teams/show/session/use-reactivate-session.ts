import { router } from '@inertiajs/react';
import { useState } from 'react';
import { activate } from '@/actions/App/Http/Controllers/TeamSessionStatusController';
import { useIdSelection } from '@/hooks/use-id-selection';
import { useTranslation } from '@/hooks/use-translation';
import { toast } from '@/lib/toast';
import { firstErrorMessage, matchesSearch } from '../helpers';
import type { CoachAssignmentRow, TeamMemberRow } from '../types';

/** State for marking a session active, with or without its removed people. */
export function useReactivateSession({
    teamId,
    sessionId,
    removedMembers,
    removedCoaches,
    onActivated,
}: {
    teamId: number;
    sessionId: number | null;
    removedMembers: TeamMemberRow[];
    removedCoaches: CoachAssignmentRow[];
    onActivated: () => void;
}) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const [mode, setMode] = useState<'fresh' | 'restore'>('fresh');
    const [memberSearch, setMemberSearch] = useState('');
    const [coachSearch, setCoachSearch] = useState('');
    const memberSelection = useIdSelection();
    const coachSelection = useIdSelection();

    const members = removedMembers
        .flatMap((row) => row.member ?? [])
        .filter((member) => !member.is_deleted)
        .filter(
            (member) =>
                !memberSearch.trim() ||
                matchesSearch(memberSearch, [
                    member.full_name,
                    member.full_name_normalized,
                    member.pno,
                ]),
        );
    const coaches = removedCoaches
        .flatMap(({ coach, role }) => (coach ? { ...coach, role } : []))
        .filter(
            (coach) =>
                !coachSearch.trim() ||
                matchesSearch(coachSearch, [
                    coach.full_name,
                    coach.display_name,
                    coach.pno,
                ]),
        );

    function resetAndSetOpen(nextOpen: boolean) {
        setMode('fresh');
        setMemberSearch('');
        setCoachSearch('');
        memberSelection.clear();
        coachSelection.clear();
        setOpen(nextOpen);
    }

    function submit() {
        if (!sessionId) {
            return;
        }

        const idsToRestore = (ids: Set<number>) =>
            mode === 'restore' ? Array.from(ids, String) : [];

        router.patch(
            activate.url(teamId),
            {
                session_id: String(sessionId),
                restore_member_ids: idsToRestore(memberSelection.ids),
                restore_coach_ids: idsToRestore(coachSelection.ids),
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    onActivated();
                    resetAndSetOpen(false);
                    toast.success(t('Session activated.'));
                },
                onError: (errors) => {
                    toast.error(
                        firstErrorMessage(errors) ??
                            t('Unable to activate session.'),
                    );
                },
            },
        );
    }

    return {
        open,
        mode,
        setMode,
        members: {
            rows: members,
            search: memberSearch,
            setSearch: setMemberSearch,
            selection: memberSelection,
        },
        coaches: {
            rows: coaches,
            search: coachSearch,
            setSearch: setCoachSearch,
            selection: coachSelection,
        },
        start: () => resetAndSetOpen(true),
        cancel: () => resetAndSetOpen(false),
        submit,
    };
}

export type ReactivateSession = ReturnType<typeof useReactivateSession>;
