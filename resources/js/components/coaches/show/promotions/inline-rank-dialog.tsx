import { Loader2 } from 'lucide-react';
import type { OrderedRankOption } from '@/components/shared/promotions/types';
import { useInlineRank } from '@/components/shared/promotions/use-inline-rank';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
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
            <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-auto p-0 text-xs font-medium text-primary hover:text-primary/80"
                onClick={() => changeOpen(true)}
            >
                + {t('Add new rank')}
            </Button>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>{t('Add new rank')}</DialogTitle>
                    <DialogDescription>
                        {t(
                            'Create a new rank master record quickly for this promotion.',
                        )}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={submit} className="space-y-4 pt-2">
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                            <Label
                                htmlFor="inline-rank-code"
                                className="text-xs"
                            >
                                {t('Rank code')}{' '}
                                <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="inline-rank-code"
                                value={data.code}
                                onChange={(e) =>
                                    setField(
                                        'code',
                                        e.target.value.toUpperCase(),
                                    )
                                }
                                placeholder="e.g. SI"
                                className="h-8 text-xs uppercase"
                            />
                            {errors.code && (
                                <p className="text-[11px] text-destructive">
                                    {errors.code}
                                </p>
                            )}
                        </div>
                        <div className="space-y-1">
                            <Label
                                htmlFor="inline-rank-order"
                                className="text-xs"
                            >
                                {t('Rank order')}{' '}
                                <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="inline-rank-order"
                                type="number"
                                min={1}
                                value={data.rank_order}
                                onChange={(e) =>
                                    setField('rank_order', e.target.value)
                                }
                                placeholder="e.g. 5"
                                className="h-8 text-xs"
                            />
                            {errors.rank_order && (
                                <p className="text-[11px] text-destructive">
                                    {errors.rank_order}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="space-y-1">
                        <Label htmlFor="inline-rank-name" className="text-xs">
                            {t('Rank name')}{' '}
                            <span className="text-destructive">*</span>
                        </Label>
                        <Input
                            id="inline-rank-name"
                            value={data.name}
                            onChange={(e) => setField('name', e.target.value)}
                            placeholder="e.g. Sub Inspector"
                            className="h-8 text-xs"
                        />
                        {errors.name && (
                            <p className="text-[11px] text-destructive">
                                {errors.name}
                            </p>
                        )}
                    </div>

                    <div className="space-y-1">
                        <Label htmlFor="inline-rank-short" className="text-xs">
                            {t('Short name')}
                        </Label>
                        <Input
                            id="inline-rank-short"
                            value={data.short_name}
                            onChange={(e) =>
                                setField('short_name', e.target.value)
                            }
                            placeholder="e.g. S.I."
                            className="h-8 text-xs"
                        />
                        {errors.short_name && (
                            <p className="text-[11px] text-destructive">
                                {errors.short_name}
                            </p>
                        )}
                    </div>

                    <div className="flex items-center gap-4 pt-1">
                        <label className="flex items-center gap-2 text-xs">
                            <input
                                type="checkbox"
                                checked={data.is_gazetted}
                                onChange={(e) =>
                                    setField('is_gazetted', e.target.checked)
                                }
                                className="rounded border-input text-primary"
                            />
                            <span>{t('Gazetted officer')}</span>
                        </label>
                        <label className="flex items-center gap-2 text-xs">
                            <input
                                type="checkbox"
                                checked={data.is_active}
                                onChange={(e) =>
                                    setField('is_active', e.target.checked)
                                }
                                className="rounded border-input text-primary"
                            />
                            <span>{t('Active')}</span>
                        </label>
                    </div>

                    <DialogFooter className="pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => changeOpen(false)}
                            disabled={saving}
                        >
                            {t('Cancel')}
                        </Button>
                        <Button type="submit" size="sm" disabled={saving}>
                            {saving && (
                                <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                            )}
                            {t('Save rank')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
