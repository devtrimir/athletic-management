import { useForm } from '@inertiajs/react';
import { ShieldIcon } from 'lucide-react';
import RankController from '@/actions/App/Http/Controllers/Settings/RankController';
import { SettingsForm } from '@/components/settings/settings-form';
import { SelectField, YesNoField } from '@/components/shared/select-field';
import { LongTextField, TextField } from '@/components/shared/text-fields';
import { useTranslation } from '@/hooks/use-translation';

const CADRE_OPTIONS = [
    'SUBORDINATE',
    'PPS',
    'IPS',
    'PPS_OR_IPS',
    'IPS_OR_PPS',
].map((cadre) => ({ value: cadre, label: cadre }));

export type Rank = {
    id: number;
    code: string;
    name: string;
    short_name: string | null;
    rank_order: number;
    cadre_type: string | null;
    is_gazetted: boolean;
    aliases: string[] | null;
    is_active: boolean;
};

/** The form shared by the new and edit pages. Without a rank it adds a new one. */
export function RankForm({ rank }: { rank?: Rank }) {
    const { t } = useTranslation();
    const form = useForm({
        code: rank?.code ?? '',
        rank_order: String(rank?.rank_order ?? ''),
        name: rank?.name ?? '',
        short_name: rank?.short_name ?? '',
        cadre_type: rank?.cadre_type ?? '',
        is_gazetted: rank?.is_gazetted ? '1' : '0',
        is_active: (rank?.is_active ?? true) ? '1' : '0',
        aliases: rank?.aliases?.join(', ') ?? '',
    });

    function save(): void {
        form.submit(
            rank ? RankController.update(rank.id) : RankController.store(),
        );
    }

    return (
        <SettingsForm
            icon={ShieldIcon}
            title={t('Rank details')}
            description={t('Name, order and cadre')}
            recordName={form.data.name || t('New rank')}
            submitLabel={rank ? t('Save changes') : t('Create rank')}
            cancelUrl={RankController.index.url()}
            isSaving={form.processing}
            onSave={save}
        >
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
                wide
                required
            />
            <TextField
                form={form}
                name="short_name"
                label={t('Short name')}
                maxLength={100}
            />
            <SelectField
                form={form}
                name="cadre_type"
                label={t('Cadre type')}
                options={CADRE_OPTIONS}
                placeholder={t('Select cadre')}
            />
            <YesNoField form={form} name="is_gazetted" label={t('Gazetted')} />
            <YesNoField form={form} name="is_active" label={t('Active')} />
            <LongTextField
                form={form}
                name="aliases"
                label={t('Aliases')}
                placeholder={t('Comma-separated aliases')}
                wide
            />
        </SettingsForm>
    );
}
