import { Loader2, Plus } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTranslation } from '@/hooks/use-translation';
import { getCsrfToken } from '@/lib/utils';
import type { OrderedRankOption } from './types';

const EMPTY_RANK = {
    code: '',
    name: '',
    rank_order: '',
    short_name: '',
    is_gazetted: false,
    is_active: true,
};

/** Creates a rank without leaving the promotion form. */
export function InlineRankDialog({
    onCreated,
}: {
    onCreated: (rank: OrderedRankOption) => void;
}) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [data, setData] = useState(EMPTY_RANK);

    function setField<K extends keyof typeof EMPTY_RANK>(
        field: K,
        value: (typeof EMPTY_RANK)[K],
    ) {
        setData((prev) => ({ ...prev, [field]: value }));
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        // React passes this event on to the promotion form around the dialog,
        // which would save the promotion too.
        e.stopPropagation();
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
                const json = (await response.json()) as {
                    errors?: Record<string, string[]>;
                };
                const nextErrors: Record<string, string> = {};
                Object.entries(json.errors ?? {}).forEach(
                    ([field, messages]) => {
                        nextErrors[field] =
                            messages[0] ?? t('The field is invalid.');
                    },
                );
                setErrors(nextErrors);

                return;
            }

            if (!response.ok) {
                throw new Error('Unable to create rank.');
            }

            const json = (await response.json()) as { rank: OrderedRankOption };
            onCreated(json.rank);
            setData(EMPTY_RANK);
            setOpen(false);
        } finally {
            setSaving(false);
        }
    }

    return (
        <Dialog
            open={open}
            onOpenChange={(nextOpen) => {
                setOpen(nextOpen);

                if (!nextOpen) {
                    setErrors({});
                }
            }}
        >
            <DialogTrigger asChild>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-5 px-1.5 text-[11px] font-normal text-muted-foreground hover:text-primary"
                >
                    <Plus className="mr-1 size-3" />
                    {t('New rank')}
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-xl" aria-describedby={undefined}>
                <DialogHeader>
                    <DialogTitle>{t('Create rank')}</DialogTitle>
                </DialogHeader>
                <form className="space-y-4" onSubmit={handleSubmit}>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-2">
                            <Label htmlFor="inline-rank-code">
                                {t('Code')}
                            </Label>
                            <Input
                                id="inline-rank-code"
                                value={data.code}
                                onChange={(e) =>
                                    setField('code', e.target.value)
                                }
                            />
                            <InputError message={errors.code} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="inline-rank-order">
                                {t('Order')}
                            </Label>
                            <Input
                                id="inline-rank-order"
                                type="number"
                                min={1}
                                value={data.rank_order}
                                onChange={(e) =>
                                    setField('rank_order', e.target.value)
                                }
                            />
                            <InputError message={errors.rank_order} />
                        </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-2">
                            <Label htmlFor="inline-rank-name-en">
                                {t('Name')}
                            </Label>
                            <Input
                                id="inline-rank-name-en"
                                value={data.name}
                                onChange={(e) =>
                                    setField('name', e.target.value)
                                }
                            />
                            <InputError message={errors.name} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="inline-rank-short-name">
                                {t('Short name')}
                            </Label>
                            <Input
                                id="inline-rank-short-name"
                                value={data.short_name}
                                onChange={(e) =>
                                    setField('short_name', e.target.value)
                                }
                            />
                            <InputError message={errors.short_name} />
                        </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-2">
                            <Label htmlFor="inline-rank-gazetted">
                                {t('Gazetted')}
                            </Label>
                            <select
                                id="inline-rank-gazetted"
                                className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
                                value={data.is_gazetted ? '1' : '0'}
                                onChange={(e) =>
                                    setField(
                                        'is_gazetted',
                                        e.target.value === '1',
                                    )
                                }
                            >
                                <option value="1">{t('Yes')}</option>
                                <option value="0">{t('No')}</option>
                            </select>
                            <InputError message={errors.is_gazetted} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="inline-rank-active">
                                {t('Active')}
                            </Label>
                            <select
                                id="inline-rank-active"
                                className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
                                value={data.is_active ? '1' : '0'}
                                onChange={(e) =>
                                    setField(
                                        'is_active',
                                        e.target.value === '1',
                                    )
                                }
                            >
                                <option value="1">{t('Yes')}</option>
                                <option value="0">{t('No')}</option>
                            </select>
                            <InputError message={errors.is_active} />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setOpen(false)}
                        >
                            {t('Cancel')}
                        </Button>
                        <Button type="submit" disabled={saving}>
                            {saving && (
                                <Loader2 className="mr-1.5 size-4 animate-spin" />
                            )}
                            {t('Create rank')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
