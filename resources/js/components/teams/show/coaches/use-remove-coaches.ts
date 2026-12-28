import { router } from '@inertiajs/react';
import { useState } from 'react';
import {
    bulkDestroy,
    destroy,
} from '@/actions/App/Http/Controllers/TeamCoachController';
import type { IdSelection } from '@/hooks/use-id-selection';
import { useTranslation } from '@/hooks/use-translation';
import { toast } from '@/lib/toast';

type RemovalRequest = {
    coachIds: number[];
    names: string[];
    /** Started from "Remove selected" and not from one row. */
    isBulk: boolean;
};

/** State for the "remove coach" confirmation, for one row or the ticked rows. */
export function useRemoveCoaches(teamId: number, selection: IdSelection) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const [request, setRequest] = useState<RemovalRequest>({
        coachIds: [],
        names: [],
        isBulk: false,
    });

    function start(nextRequest: RemovalRequest) {
        setRequest(nextRequest);
        setOpen(true);
    }

    function removeOne(coachId: number) {
        router.delete(destroy.url([teamId, coachId]), {
            preserveScroll: true,
            onSuccess: () => toast.success(t('Coach removed from team.')),
        });
    }

    function removeSelected(coachIds: number[]) {
        router.delete(bulkDestroy.url(teamId), {
            data: { coach_ids: coachIds },
            preserveScroll: true,
            onSuccess: () => {
                selection.clear();
                toast.success(
                    t(':count coaches removed from team.').replace(
                        ':count',
                        String(coachIds.length),
                    ),
                );
            },
        });
    }

    function confirm() {
        if (request.isBulk) {
            removeSelected(request.coachIds);
        } else {
            removeOne(request.coachIds[0]);
        }

        setOpen(false);
    }

    return { open, setOpen, request, start, confirm };
}

export type RemoveCoaches = ReturnType<typeof useRemoveCoaches>;
