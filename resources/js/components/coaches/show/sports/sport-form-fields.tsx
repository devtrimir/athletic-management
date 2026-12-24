import { Combobox } from '@/components/combobox';
import { DatePicker } from '@/components/date-picker';
import { FormField } from '@/components/members/form/form-field';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { useTranslation } from '@/hooks/use-translation';
import type { SportOption, TierOption } from './types';
import type { SportForm } from './use-sport-form';

export function SportFormFields({
    form: { data, setData, errors },
    sportOptions,
    tiers,
}: {
    form: SportForm;
    sportOptions: SportOption[];
    tiers: TierOption[];
}) {
    const { t } = useTranslation();
    const tierItems = tiers.map((tier) => ({
        value: String(tier.id),
        label: tier.label_hi || tier.label_en || tier.code,
    }));

    /** The name is saved next to the id, so lists can show it directly. */
    function changeTier(tierId: string) {
        const tier = tierItems.find(({ value }) => value === tierId);

        setData({
            ...data,
            level_master_id: tierId,
            level: tier?.label ?? '',
        });
    }

    return (
        <div className="grid gap-4 py-4 lg:grid-cols-2">
            <FormField label={t('Sport')} error={errors.sport_id}>
                <Combobox
                    value={data.sport_id}
                    onValueChange={(value) => setData('sport_id', value)}
                    items={sportOptions.map((sport) => ({
                        value: String(sport.id),
                        label: sport.name,
                        badge: sport.category ? t(sport.category) : undefined,
                    }))}
                    placeholder={t('Select sport')}
                    searchPlaceholder={t('Search sports…')}
                />
            </FormField>
            <FormField
                label={t('Tier / level')}
                error={errors.level_master_id ?? errors.level}
            >
                <Combobox
                    value={data.level_master_id}
                    onValueChange={changeTier}
                    items={tierItems}
                    placeholder={t('Select tier / level')}
                    searchPlaceholder={t('Search tiers…')}
                />
            </FormField>
            <FormField
                label={t('Sport event / discipline')}
                error={errors.sport_event}
            >
                <Input
                    value={data.sport_event}
                    onChange={(event) =>
                        setData('sport_event', event.target.value)
                    }
                    placeholder={t('e.g. 100m, freestyle, kata')}
                />
            </FormField>
            <div className="grid gap-2 sm:grid-cols-2">
                <FormField label={t('From')} error={errors.effective_from}>
                    <DatePicker
                        value={data.effective_from}
                        onChange={(value) => setData('effective_from', value)}
                    />
                </FormField>
                <FormField label={t('To')} error={errors.effective_to}>
                    <DatePicker
                        value={data.effective_to}
                        onChange={(value) => setData('effective_to', value)}
                    />
                </FormField>
            </div>
            <FormField label={t('Notes')} error={errors.notes}>
                <Input
                    value={data.notes}
                    onChange={(event) => setData('notes', event.target.value)}
                />
            </FormField>
            <div className="flex items-center gap-3 pt-6">
                <Checkbox
                    checked={data.is_primary}
                    onCheckedChange={(checked) =>
                        setData('is_primary', !!checked)
                    }
                />
                <span className="text-sm text-muted-foreground">
                    {t('Mark as primary')}
                </span>
            </div>
        </div>
    );
}
