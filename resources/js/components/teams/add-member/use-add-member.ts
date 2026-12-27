import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import {
    available,
    store,
} from '@/actions/App/Http/Controllers/TeamMemberController';
import type { MemberOption } from '@/components/member-picker';
import type { RosterTeam } from '@/components/teams/show/types';
import { useMemberSelection } from '@/components/teams/use-member-selection';
import {
    availableQuery,
    initialFilters,
    manualSearchQuery,
} from './availability';
import type { AvailabilityFilters } from './availability';
import { useAvailableAthletes } from './use-available-athletes';

const SEARCH_DELAY_MS = 250;

/** Filters, chosen athletes and form values of the add-member dialog. */
export function useAddMember({
    team,
    selectedSessionId,
    onSaved,
}: {
    team: RosterTeam;
    selectedSessionId: number | null;
    onSaved: (added: MemberOption[]) => void;
}) {
    const [filters, setFilters] = useState(() => initialFilters(team));
    const form = useForm({
        member_ids: [] as string[],
        session_id: selectedSessionId ? String(selectedSessionId) : '',
        role: 'PLAYER',
        joined_on: '',
    });
    const { selected, isSelected, select, add, remove } = useMemberSelection(
        (memberIds) => form.setData('member_ids', memberIds),
    );
    const sessionId = form.data.session_id;
    const { athletes, loading, failed } = useAvailableAthletes(
        available.url(team, { query: availableQuery(filters, sessionId) }),
        filters.search ? SEARCH_DELAY_MS : 0,
    );

    const allSelected = athletes.length > 0 && athletes.every(isSelected);

    function toggle(athlete: MemberOption) {
        if (isSelected(athlete)) {
            remove(athlete);
        } else {
            add(athlete);
        }
    }

    /** Affects only the athletes in the list, not ones chosen under other filters. */
    function toggleAll() {
        if (allSelected) {
            const listed = new Set(athletes.map(({ id }) => id));
            select(selected.filter(({ id }) => !listed.has(id)));
        } else {
            const missing = athletes.filter((athlete) => !isSelected(athlete));
            select([...selected, ...missing]);
        }
    }

    function submit(event: React.FormEvent) {
        event.preventDefault();
        form.post(store.url(team), {
            preserveScroll: true,
            onSuccess: () => onSaved(selected),
        });
    }

    return {
        form,
        filters,
        changeFilters: (changes: Partial<AvailabilityFilters>) =>
            setFilters((current) => ({ ...current, ...changes })),
        manualFilters: manualSearchQuery(filters, sessionId, team.id),
        athletes,
        loading,
        failed,
        selected,
        isSelected,
        allSelected,
        add,
        remove,
        toggle,
        toggleAll,
        clear: () => select([]),
        submit,
    };
}

export type AddMember = ReturnType<typeof useAddMember>;
