import { Combobox } from '@/components/combobox';
import type { ComboboxItem } from '@/components/combobox';
import { FormField } from '@/components/members/form/form-field';
import { PostingFields } from '@/components/shared/posting-fields';
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from '@/hooks/use-translation';
import type { CoachFormState } from './coach-form';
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
}: {
    form: CoachFormState;
    options: CoachFormOptions;
}) {
    const { t } = useTranslation();

    return (
        <>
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
        </>
    );
}

export function NoteFields({
    form: { data, setData, errors },
}: {
    form: CoachFormState;
}) {
    const { t } = useTranslation();

    return (
        <>
            <FormField
                label={t('Address')}
                htmlFor="address"
                wide
                error={errors.address}
            >
                <Textarea
                    id="address"
                    value={data.address}
                    onChange={(event) => setData('address', event.target.value)}
                    rows={3}
                />
            </FormField>
            <FormField label={t('Bio')} htmlFor="bio" wide error={errors.bio}>
                <Textarea
                    id="bio"
                    value={data.bio}
                    onChange={(event) => setData('bio', event.target.value)}
                    rows={3}
                />
            </FormField>
        </>
    );
}
