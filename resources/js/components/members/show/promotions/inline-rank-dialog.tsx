import { Loader2, Plus } from 'lucide-react';
import InputError from '@/components/input-error';
import type { OrderedRankOption } from '@/components/shared/promotions/types';
import { useInlineRank } from '@/components/shared/promotions/use-inline-rank';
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

/** Creates a rank without leaving the promotion form. */
export function InlineRankDialog({
    onCreated,
}: {
    onCreated: (rank: OrderedRankOption) => void;
}) {
    const { t } = useTranslation();
    const { open, changeOpen, saving, errors, data, setField, submit } =
        useInlineRank(onCreated);

    return (
        <Dialog open={open} onOpenChange={changeOpen}>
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
                <form className="space-y-4" onSubmit={submit}>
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
                            onClick={() => changeOpen(false)}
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
