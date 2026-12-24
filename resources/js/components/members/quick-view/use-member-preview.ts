import { useHttp } from '@inertiajs/react';
import { startTransition, useEffect, useState } from 'react';
import MemberPreviewController from '@/actions/App/Http/Controllers/Api/V1/MemberPreviewController';
import { normalizePreview } from './helpers';
import type { MemberPreview } from './types';

/** Loads the member's details each time the panel opens. */
export function useMemberPreview(memberId: number | null, open: boolean) {
    const [data, setData] = useState<MemberPreview | null>(null);
    const [error, setError] = useState(false);
    const { get, processing } = useHttp<Record<string, never>, MemberPreview>(
        {},
    );

    useEffect(() => {
        if (!open || memberId === null) {
            return;
        }

        startTransition(() => {
            setData(null);
            setError(false);
        });
        get(MemberPreviewController.url(memberId), {
            onSuccess: (res) =>
                setData(normalizePreview(res as unknown as MemberPreview)),
            onError: () => setError(true),
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, memberId]);

    return { data, error, loading: processing };
}
