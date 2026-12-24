import { router } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { update } from '@/actions/App/Http/Controllers/TeamMemberController';
import type { TeamMemberRow } from '../types';

export function useEditMembership(teamId: number) {
    const [membershipId, setMembershipId] = useState<number | null>(null);
    const [data, setData] = useState({
        role: 'PLAYER',
        joined_on: '',
        left_on: '',
    });

    function start(row: TeamMemberRow) {
        setMembershipId(row.id);
        setData({
            role: row.role ?? 'PLAYER',
            joined_on: row.joined_on ?? '',
            left_on: row.left_on ?? '',
        });
    }

    function cancel() {
        setMembershipId(null);
    }

    function submit(event: FormEvent) {
        event.preventDefault();

        if (membershipId === null) {
            return;
        }

        router.patch(update.url([teamId, membershipId]), data, {
            preserveScroll: true,
            onSuccess: cancel,
        });
    }

    return {
        open: membershipId !== null,
        data,
        setData,
        start,
        cancel,
        submit,
    };
}

export type EditMembership = ReturnType<typeof useEditMembership>;
