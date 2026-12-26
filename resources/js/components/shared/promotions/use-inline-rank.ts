import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import { getCsrfToken } from '@/lib/utils';
import type { OrderedRankOption } from './types';

const EMPTY_RANK = {
    code: '',
    name: '',
    rank_order: '',
    short_name: '',
    is_gazetted: '0',
    is_active: '1',
};

type RankField = keyof typeof EMPTY_RANK;

/** State and saving for the dialog that creates a rank from the promotion form. */
export function useInlineRank(onCreated: (rank: OrderedRankOption) => void) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState<Partial<Record<RankField, string>>>(
        {},
    );
    const [data, setData] = useState(EMPTY_RANK);

    function setField(field: RankField, value: string): void {
        // Rank codes are written in capitals.
        const nextValue = field === 'code' ? value.toUpperCase() : value;

        setData((current) => ({ ...current, [field]: nextValue }));
    }

    function changeOpen(nextOpen: boolean): void {
        setOpen(nextOpen);

        if (!nextOpen) {
            setErrors({});
        }
    }

    async function showFieldErrors(response: Response): Promise<void> {
        const json = (await response.json()) as {
            errors?: Record<string, string[]>;
        };
        const fieldErrors: Record<string, string> = {};

        for (const [field, messages] of Object.entries(json.errors ?? {})) {
            fieldErrors[field] = messages[0] ?? t('The field is invalid.');
        }

        setErrors(fieldErrors);
    }

    async function submit(event: FormEvent): Promise<void> {
        event.preventDefault();
        // React passes this event on to the promotion form around the dialog,
        // which would save the promotion too.
        event.stopPropagation();
        setSaving(true);
        setErrors({});

        try {
            const response = await fetch('/settings/ranks/inline', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                body: JSON.stringify({
                    ...data,
                    rank_order: Number(data.rank_order),
                    short_name: data.short_name || null,
                }),
            });

            if (response.status === 422) {
                await showFieldErrors(response);

                return;
            }

            if (!response.ok) {
                throw new Error('Unable to create rank.');
            }

            const json = (await response.json()) as { rank: OrderedRankOption };
            onCreated(json.rank);
            setData(EMPTY_RANK);
            changeOpen(false);
        } catch {
            setErrors({
                code: t('Failed to create rank. Please try again.'),
            });
        } finally {
            setSaving(false);
        }
    }

    return {
        open,
        changeOpen,
        saving,
        form: { data, errors, setData: setField },
        submit,
    };
}
