import { DatePicker } from '@/components/date-picker';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useTranslation } from '@/hooks/use-translation';
import { PromotionField } from './promotion-field';
import type { PromotionFormFields } from './promotion-form';

export function RewardFields({ form }: { form: PromotionFormFields }) {
    const { t } = useTranslation();
    const { data, errors, setData } = form;

    return (
        <div className="space-y-4 rounded-lg border bg-card p-4 shadow-2xs">
            <div className="flex items-center justify-between border-b pb-2.5">
                <span className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                    {t('Reward details')}
                </span>
                <Badge
                    variant="outline"
                    className="border-emerald-300 text-[11px] font-medium text-emerald-700 dark:text-emerald-400"
                >
                    {t('Sanctioned Amount')}
                </Badge>
            </div>

            <div className="grid items-start gap-4 sm:grid-cols-2">
                <PromotionField
                    label={t('Cash reward amount')}
                    required
                    error={errors.cash_reward_amount}
                >
                    <div className="relative">
                        <span className="absolute top-2.5 left-3 text-xs font-bold text-muted-foreground">
                            ₹
                        </span>
                        <Input
                            type="number"
                            step="0.01"
                            min="0.01"
                            value={data.cash_reward_amount}
                            onChange={(e) =>
                                setData('cash_reward_amount', e.target.value)
                            }
                            placeholder="50000"
                            className="h-9 pl-7 text-xs font-medium"
                        />
                    </div>
                </PromotionField>
                <PromotionField
                    label={t('Cash reward date')}
                    required
                    error={errors.cash_reward_date}
                >
                    <DatePicker
                        value={data.cash_reward_date}
                        onChange={(value) => setData('cash_reward_date', value)}
                    />
                </PromotionField>
            </div>

            <div className="grid items-start gap-4 sm:grid-cols-2">
                <PromotionField
                    label={t('Sanction / Order reference')}
                    required
                    error={errors.cash_reward_reference}
                >
                    <Input
                        value={data.cash_reward_reference}
                        onChange={(e) =>
                            setData('cash_reward_reference', e.target.value)
                        }
                        placeholder={t('e.g. GO No. 128/Sports/2026')}
                        className="h-9 text-xs"
                    />
                </PromotionField>
                <PromotionField
                    label={t('Remarks / Notes')}
                    error={errors.cash_reward_remarks}
                >
                    <Input
                        value={data.cash_reward_remarks}
                        onChange={(e) =>
                            setData('cash_reward_remarks', e.target.value)
                        }
                        placeholder={t('Disbursement notes or remarks')}
                        className="h-9 text-xs"
                    />
                </PromotionField>
            </div>
        </div>
    );
}
