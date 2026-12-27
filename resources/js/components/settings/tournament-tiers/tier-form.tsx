import { useForm } from '@inertiajs/react';
import { Medal } from 'lucide-react';
import TournamentTierController from '@/actions/App/Http/Controllers/Settings/TournamentTierController';
import { SettingsForm } from '@/components/settings/settings-form';
import { SelectField } from '@/components/shared/select-field';
import { TextField } from '@/components/shared/text-fields';
import { useTranslation } from '@/hooks/use-translation';

const TIER_CODE_OPTIONS = [
    { value: 'INTERNATIONAL', label: 'International' },
    { value: 'NATIONAL', label: 'National' },
    { value: 'AIPSC', label: 'AIPSC' },
    { value: 'STATE', label: 'State' },
    { value: 'ZONAL', label: 'Zonal' },
    { value: 'OTHER', label: 'Other' },
];

export type Tier = {
    id: number;
    code: string;
    label_hi: string;
    label_en: string;
    weight: number;
};

/** The form shared by the new and edit pages. Without a tier it adds a new one. */
export function TierForm({ tier }: { tier?: Tier }) {
    const { t } = useTranslation();
    const form = useForm({
        code: tier?.code ?? '',
        label_hi: tier?.label_hi ?? '',
        label_en: tier?.label_en ?? '',
        weight: String(tier?.weight ?? ''),
    });

    function save(): void {
        form.submit(
            tier
                ? TournamentTierController.update(tier.id)
                : TournamentTierController.store(),
        );
    }

    return (
        <SettingsForm
            icon={Medal}
            title={t('Tier details')}
            description={t('Label in both languages and weight')}
            recordName={form.data.label_en || t('New tournament tier')}
            submitLabel={tier ? t('Save changes') : t('Create tier')}
            cancelUrl={TournamentTierController.index.url()}
            isSaving={form.processing}
            onSave={save}
        >
            <TextField
                form={form}
                name="label_hi"
                label={t('Label (Hindi)')}
                placeholder="e.g. अंतरराष्ट्रीय"
                maxLength={100}
                wide
                required
            />
            <TextField
                form={form}
                name="label_en"
                label={t('Label (English)')}
                placeholder="e.g. International"
                maxLength={100}
                wide
                required
            />
            <SelectField
                form={form}
                name="code"
                label={t('Code')}
                options={TIER_CODE_OPTIONS}
                placeholder={t('Select a tier code')}
                required
            />
            <TextField
                form={form}
                name="weight"
                label={t('Weight')}
                help={t('Higher weight = higher tier priority.')}
                type="number"
                min={0}
                max={32767}
                placeholder="e.g. 100"
                className="tabular-nums"
                required
            />
        </SettingsForm>
    );
}
