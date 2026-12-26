import { router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { index } from '@/actions/App/Http/Controllers/TeamController';
import { close } from '@/actions/App/Http/Controllers/TeamSessionStatusController';
import { todayIsoDate } from '@/lib/dates';

/** State for marking the selected session inactive. */
export function useCloseSession(teamId: number, sessionId: number | null) {
    const [open, setOpen] = useState(false);
    const emptyForm = {
        session_id: sessionId ? String(sessionId) : '',
        closed_on: todayIsoDate(),
        reason: '',
        remove_coaches: false,
        preserve_members: false,
    };
    const form = useForm(emptyForm);

    function start() {
        form.setData(emptyForm);
        form.clearErrors();
        setOpen(true);
    }

    function submit(event: FormEvent) {
        event.preventDefault();

        form.patch(close.url(teamId), {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                setOpen(false);

                if (sessionId) {
                    router.get(
                        index.url(),
                        {
                            'filter[session_id]': String(sessionId),
                            'filter[is_active]': '0',
                        },
                        { replace: true },
                    );
                }
            },
        });
    }

    return { open, form, start, cancel: () => setOpen(false), submit };
}

export type CloseSession = ReturnType<typeof useCloseSession>;
