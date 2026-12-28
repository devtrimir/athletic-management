import { DatePicker } from '@/components/date-picker';
import { RankField } from '@/components/members/form/rank-field';
import { FormField } from '@/components/shared/form-field';
import { PostingFields } from '@/components/shared/posting-fields';
import { LongTextField, TextField } from '@/components/shared/text-fields';
import { Checkbox } from '@/components/ui/checkbox';
import { useTranslation } from '@/hooks/use-translation';
import type { InchargeFormState } from './use-incharge-form';

export function ServiceFields({
    inchargeForm: { form, options, rankChoice, initialRankChoice },
}: {
    inchargeForm: InchargeFormState;
}) {
    const { t } = useTranslation();
    const { data, setData, errors } = form;

    return (
        <>
            <TextField
                form={form}
                name="pno"
                label={t('PNO')}
                maxLength={20}
                className="font-mono"
                required
            />
            <RankField
                id="rank"
                label={t('Rank')}
                ranks={options.ranks}
                choice={rankChoice}
                onChange={(rank) => setData('rank', rank)}
                error={errors.rank}
            />
            <FormField
                label={t('Joining date')}
                htmlFor="joining_date"
                error={errors.joining_date}
            >
                <DatePicker
                    id="joining_date"
                    value={data.joining_date}
                    onChange={(value) => setData('joining_date', value)}
                />
            </FormField>
            <FormField
                label={t('Promotion date')}
                htmlFor="promotion_date"
                error={errors.promotion_date}
            >
                <DatePicker
                    id="promotion_date"
                    value={data.promotion_date}
                    onChange={(value) => setData('promotion_date', value)}
                />
            </FormField>
            <RankField
                id="initial_rank"
                label={t('Initial rank')}
                hint={t('(rank at hiring)')}
                ranks={options.ranks}
                choice={initialRankChoice}
                onChange={(rank) => setData('initial_rank', rank)}
                error={errors.initial_rank}
            />
            <PostingFields
                unit={{
                    id: 'unit_id',
                    label: t('Posting unit'),
                    value: data.unit_id,
                    options: options.units,
                    error: errors.unit_id,
                }}
                district={{
                    id: 'district_id',
                    label: t('Posting district'),
                    value: data.district_id,
                    options: options.districts,
                    error: errors.district_id,
                }}
                onChange={(unitId, districtId) =>
                    setData((current) => ({
                        ...current,
                        unit_id: unitId,
                        district_id: districtId,
                    }))
                }
            />
        </>
    );
}

export function StatusFields({
    inchargeForm: { form },
}: {
    inchargeForm: InchargeFormState;
}) {
    const { t } = useTranslation();

    return (
        <>
            <FormField
                label={t('Status')}
                htmlFor="is_active"
                error={form.errors.is_active}
            >
                <label className="flex h-9 items-center gap-2 text-sm">
                    <Checkbox
                        id="is_active"
                        checked={form.data.is_active}
                        onCheckedChange={(checked) =>
                            form.setData('is_active', checked === true)
                        }
                    />
                    {t('Active')}
                </label>
            </FormField>
            <LongTextField
                form={form}
                name="remarks"
                label={t('Remarks')}
                wide
            />
        </>
    );
}
