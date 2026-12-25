import type { ReactNode } from 'react';
import { Combobox } from '@/components/combobox';
import type { ComboboxItem } from '@/components/combobox';
import { FormField } from '@/components/members/form/form-field';
import { PostingFields } from '@/components/shared/posting-fields';
import { Input } from '@/components/ui/input';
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

export function IdentityFields({
    form: { data, setData, errors },
    isLinkedToPlayer,
    pnoNotice,
}: {
    form: CoachFormState;
    isLinkedToPlayer: boolean;
    pnoNotice: ReactNode;
}) {
    const { t } = useTranslation();

    return (
        <div className="grid gap-5 sm:grid-cols-2">
            <FormField
                label={t('Name')}
                htmlFor="full_name"
                required
                error={errors.full_name}
            >
                <Input
                    id="full_name"
                    value={data.full_name}
                    onChange={(event) =>
                        setData('full_name', event.target.value)
                    }
                    maxLength={255}
                    required
                />
            </FormField>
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
            {pnoNotice}
        </div>
    );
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
            <div className="grid gap-5 sm:grid-cols-2">
                <PostingFields
                    unit={{
                        id: 'unit_id',
                        label: t('Unit'),
                        value: data.unit_id,
                        options: options.units,
                        error: errors.unit_id,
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
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
                <FormField label={t('Rank')} htmlFor="rank_master_id">
                    <Combobox
                        id="rank_master_id"
                        value={data.rank_master_id}
                        onValueChange={(value) =>
                            setData('rank_master_id', value)
                        }
                        items={rankOrNisItems(options.ranks)}
                        placeholder={t('Select rank')}
                        searchPlaceholder={t('Search ranks…')}
                    />
                </FormField>
                <FormField label={t('NIS info')} htmlFor="nis_master_id">
                    <Combobox
                        id="nis_master_id"
                        value={data.nis_master_id}
                        onValueChange={(value) =>
                            setData('nis_master_id', value)
                        }
                        items={rankOrNisItems(options.nisMasters)}
                        placeholder={t('Select NIS info')}
                        searchPlaceholder={t('Search NIS info…')}
                    />
                </FormField>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
                <FormField label={t('Tier / level')} htmlFor="tier_master_id">
                    <Combobox
                        id="tier_master_id"
                        value={data.tier_master_id}
                        onValueChange={(value) =>
                            setData('tier_master_id', value)
                        }
                        items={tierItems(options.tiers)}
                        placeholder={t('Select tier / level')}
                        searchPlaceholder={t('Search tiers…')}
                    />
                </FormField>
            </div>
        </>
    );
}
