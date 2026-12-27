import { router } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { update } from '@/actions/App/Http/Controllers/TeamMemberController';
import type { TeamMemberRow } from '../types';

export function useEditMembership(teamId: number) {
    const [membership, setMembership] = useState<TeamMemberRow | null>(null);
    const [data, setData] = useState({
        role: 'PLAYER',
        joined_on: '',
        left_on: '',
    });

    function start(row: TeamMemberRow) {
        setMembership(row);
        setData({
            role: row.role ?? 'PLAYER',
            joined_on: row.joined_on ?? '',
            left_on: row.left_on ?? '',
        });
    }

    function cancel() {
        setMembership(null);
    }

    function submit(event: FormEvent) {
        event.preventDefault();

        if (membership === null) {
            return;
        }

        router.patch(update.url([teamId, membership.id]), data, {
            preserveScroll: true,
            onSuccess: cancel,
        });
    }

    return {
        open: membership !== null,
        /** Only then there is a leaving date to correct. */
        hasLeft: Boolean(membership?.left_on),
        data,
        setData,
        start,
        cancel,
        submit,
    };
}

export type EditMembership = ReturnType<typeof useEditMembership>;
