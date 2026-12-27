import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Combobox } from '@/components/combobox';
import type { ComboboxItem } from '@/components/combobox';
import { DatePicker } from '@/components/date-picker';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useTranslation } from '@/hooks/use-translation';
import { PromotionField } from './promotion-field';
import type { PromotionFormFields } from './promotion-form';

type Props = {
    title: string;
    form: PromotionFormFields;
    /** Names shown in the "from → to" preview. */
    fromRankName: string;
    toRankName: string;
    rankItems: ComboboxItem[];
    /** Button that creates a rank missing from the list. */
    newRankButton: ReactNode;
};

/** Rank, date and order of a promotion. */
export function RankFields({
    title,
    form,
    fromRankName,
    toRankName,
    rankItems,
    newRankButton,
}: Props) {
    const { t } = useTranslation();
    const { data, errors, setData } = form;

    return (
        <div className="space-y-4 rounded-lg border bg-card p-4 shadow-2xs">
            <div className="flex items-center justify-between border-b pb-2.5">
                <span className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                    {title}
                </span>
                <Badge
                    variant="outline"
                    className="border-primary/30 text-[11px] font-medium text-primary"
                >
                    {t('Rank Progression')}
                </Badge>
            </div>

            <RankChangePreview fromRank={fromRankName} toRank={toRankName} />

            <div className="grid items-start gap-4 sm:grid-cols-2">
                <PromotionField
                    label={t('Promotion date')}
                    required
                    error={errors.promotion_date}
                >
                    <DatePicker
                        value={data.promotion_date}
                        onChange={(value) => setData('promotion_date', value)}
                    />
                </PromotionField>
                <PromotionField
                    label={t('Promoted to rank')}
                    required
                    action={newRankButton}
                    error={errors.to_rank}
                >
                    <Combobox
                        value={data.to_rank}
                        onValueChange={(value) => setData('to_rank', value)}
                        items={rankItems}
                        placeholder={t('Search and select rank')}
                        searchPlaceholder={t('Search ranks by code or name…')}
                        emptyMessage={t('No ranks found.')}
                    />
                </PromotionField>
            </div>

            <div className="grid items-start gap-4 sm:grid-cols-2">
                <PromotionField
                    label={t('Order number / Reason')}
                    error={errors.reason}
                >
                    <Input
                        value={data.reason}
                        onChange={(e) => setData('reason', e.target.value)}
                        placeholder={t(
                            'e.g. PHQ Order No. 45/Sports/2026 - Out of turn promotion',
                        )}
                        className="h-9 text-xs"
                    />
                </PromotionField>
                <PromotionField
                    label={t('Remarks / Notes')}
                    error={errors.remarks}
                >
                    <Input
                        value={data.remarks}
                        onChange={(e) => setData('remarks', e.target.value)}
                        placeholder={t(
                            'Additional committee remarks or remarks',
                        )}
                        className="h-9 text-xs"
                    />
                </PromotionField>
            </div>
        </div>
    );
}

function RankChangePreview({
    fromRank,
    toRank,
}: {
    fromRank: string;
    toRank: string;
}) {
    const { t } = useTranslation();

    return (
        <div className="flex items-center justify-between gap-3 rounded-md border border-slate-200 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="min-w-0 flex-1">
                <span className="block text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                    {t('Current rank')}
                </span>
                <span className="mt-0.5 block truncate text-sm font-semibold text-foreground">
                    {fromRank || t('Unknown')}
                </span>
            </div>
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <ArrowRight className="size-4" />
            </div>
            <div className="min-w-0 flex-1 text-right">
                <span className="block text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                    {t('Promoted to rank')}
                </span>
                <span
                    className={`mt-0.5 block truncate text-sm font-semibold ${
                        toRank ? 'text-primary' : 'text-muted-foreground italic'
                    }`}
                >
                    {toRank || t('Select target rank')}
                </span>
            </div>
        </div>
    );
}
