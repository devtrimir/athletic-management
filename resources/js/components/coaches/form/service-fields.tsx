import { useState } from 'react';
import type { ReactNode } from 'react';
import { Combobox } from '@/components/combobox';
import type { ComboboxItem } from '@/components/combobox';
import { DatePicker } from '@/components/date-picker';
import { RankField } from '@/components/members/form/rank-field';
import { useRankChoice } from '@/components/members/form/use-other-choice';
import { FormField } from '@/components/shared/form-field';
import { PostingFields } from '@/components/shared/posting-fields';
import { LongTextField } from '@/components/shared/text-fields';
import { Input } from '@/components/ui/input';
import { useStatusOptions } from '@/hooks/use-status-options';
import { useTranslation } from '@/hooks/use-translation';
import type { CoachFormState } from './coach-form';
import { OptionSelect } from './option-select';
import type { CoachFormOptions } from './types';

function rankOrNisItems(options: CoachFormOptions['ranks']): ComboboxItem[] {
    return options.map(({ id, name, short_name: shortName }) => ({
        value: String(id),
        label: shortName ? `${name} (${shortName})` : name,
    }));
}

function tierItems(tiers: CoachFormOptions['tiers']): ComboboxItem[] {
    return tiers.map((tier) => ({
        value: String(tier.id),
        label: tier.label ?? tier.label_en ?? tier.label_hi,
    }));
}

export function ServiceFields({
    form: { data, setData, errors },
    options,
    isLinkedToPlayer,
    pnoNotice,
}: {
    form: CoachFormState;
    options: CoachFormOptions;
    isLinkedToPlayer: boolean;
    pnoNotice: ReactNode;
}) {
    const { t } = useTranslation();
    const initialRankChoice = useRankChoice(data.initial_rank, options.ranks);

    return (
        <>
            <FormField label={t('PNO')} htmlFor="pno" error={errors.pno}>
                <Input
                    id="pno"
                    value={data.pno}
                    onChange={(event) => setData('pno', event.target.value)}
                    maxLength={20}
                    readOnly={isLinkedToPlayer}
                    className="font-mono"
                />
                {isLinkedToPlayer && (
                    <p className="text-xs text-muted-foreground">
                        {t('PNO is locked to the linked player profile.')}
                    </p>
                )}
            </FormField>
            <FormField
                label={t('Rank')}
                htmlFor="rank_master_id"
                error={errors.rank_master_id}
            >
                <Combobox
                    id="rank_master_id"
                    value={data.rank_master_id}
                    onValueChange={(value) => setData('rank_master_id', value)}
                    items={rankOrNisItems(options.ranks)}
                    placeholder={t('Select rank')}
                    searchPlaceholder={t('Search ranks…')}
                />
            </FormField>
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
            {pnoNotice}
            <RankField
                id="initial_rank"
                label={t('Initial rank')}
                hint={t('(rank at hiring)')}
                ranks={options.ranks}
                choice={initialRankChoice}
                onChange={(value) => setData('initial_rank', value)}
                error={errors.initial_rank}
            />
            <PostingFields
                unit={{
                    id: 'unit_id',
                    label: t('Unit'),
                    value: data.unit_id,
                    options: options.units,
                    error: errors.unit_id,
                    wide: true,
                }}
                district={{
                    id: 'district_id',
                    label: t('District'),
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

/** The level, certificate and status that only a coach has. */
export function CoachingFields({
    form,
    options,
}: {
    form: CoachFormState;
    options: CoachFormOptions;
}) {
    const { t } = useTranslation();
    const { data, setData, errors } = form;
    const [initialStatus] = useState(data.coach_status);
    const statusOptions = useStatusOptions('coaches', initialStatus);

    return (
        <>
            <FormField
                label={t('Tier / level')}
                htmlFor="tier_master_id"
                error={errors.tier_master_id}
            >
                <Combobox
                    id="tier_master_id"
                    value={data.tier_master_id}
                    onValueChange={(value) => setData('tier_master_id', value)}
                    items={tierItems(options.tiers)}
                    placeholder={t('Select tier / level')}
                    searchPlaceholder={t('Search tiers…')}
                />
            </FormField>
            <FormField
                label={t('NIS info')}
                htmlFor="nis_master_id"
                error={errors.nis_master_id}
            >
                <Combobox
                    id="nis_master_id"
                    value={data.nis_master_id}
                    onValueChange={(value) => setData('nis_master_id', value)}
                    items={rankOrNisItems(options.nisMasters)}
                    placeholder={t('Select NIS info')}
                    searchPlaceholder={t('Search NIS info…')}
                />
            </FormField>
            <FormField
                label={t('Status')}
                htmlFor="coach_status"
                error={errors.coach_status}
            >
                <OptionSelect
                    id="coach_status"
                    value={data.coach_status}
                    placeholder={t('Select status')}
                    options={statusOptions.forForm}
                    onChange={(value) => setData('coach_status', value)}
                />
            </FormField>
            <LongTextField form={form} name="bio" label={t('Bio')} wide />
        </>
    );
}
