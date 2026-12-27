import { Loader2, Plus } from 'lucide-react';
import { YesNoField } from '@/components/shared/select-field';
import { TextField } from '@/components/shared/text-fields';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import type { OrderedRankOption } from './types';
import { useInlineRank } from './use-inline-rank';

/** Creates a rank without leaving the promotion form. */
export function InlineRankDialog({
    onCreated,
}: {
    onCreated: (rank: OrderedRankOption) => void;
}) {
    const { t } = useTranslation();
    const { open, changeOpen, saving, form, submit } = useInlineRank(onCreated);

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
                        <TextField
                            form={form}
                            name="code"
                            label={t('Code')}
                            maxLength={50}
                            required
                        />
                        <TextField
                            form={form}
                            name="rank_order"
                            label={t('Order')}
                            type="number"
                            min={1}
                            required
                        />
                        <TextField
                            form={form}
                            name="name"
                            label={t('Name')}
                            maxLength={255}
                            required
                        />
                        <TextField
                            form={form}
                            name="short_name"
                            label={t('Short name')}
                            maxLength={100}
                        />
                        <YesNoField
                            form={form}
                            name="is_gazetted"
                            label={t('Gazetted')}
                        />
                        <YesNoField
                            form={form}
                            name="is_active"
                            label={t('Active')}
                        />
                    </div>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={saving}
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
