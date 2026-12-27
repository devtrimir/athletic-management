import { useForm } from '@inertiajs/react';
import { LocateIcon } from 'lucide-react';
import DistrictController from '@/actions/App/Http/Controllers/Settings/DistrictController';
import { SettingsForm } from '@/components/settings/settings-form';
import { TextField } from '@/components/shared/text-fields';
import { useTranslation } from '@/hooks/use-translation';

export type District = {
    id: number;
    name: string;
    state: string;
    code: string;
};

/** The form shared by the new and edit pages. Without a district it adds a new one. */
export function DistrictForm({ district }: { district?: District }) {
    const { t } = useTranslation();
    const form = useForm({
        name: district?.name ?? '',
        state: district?.state ?? 'Uttar Pradesh',
        code: district?.code ?? '',
    });

    function save(): void {
        form.submit(
            district
                ? DistrictController.update(district.id)
                : DistrictController.store(),
        );
    }

    return (
        <SettingsForm
            icon={LocateIcon}
            title={t('District details')}
            description={t('Name, state and code')}
            recordName={form.data.name || t('New district')}
            submitLabel={district ? t('Save changes') : t('Create district')}
            cancelUrl={DistrictController.index.url()}
            isSaving={form.processing}
            onSave={save}
        >
            <TextField
                form={form}
                name="name"
                label={t('Name')}
                placeholder="e.g. लखनऊ"
                maxLength={100}
                wide
                required
            />
            <TextField
                form={form}
                name="state"
                label={t('State')}
                maxLength={100}
                required
            />
            <TextField
                form={form}
                name="code"
                label={t('Code')}
                placeholder="e.g. LKO"
                className="font-mono"
                maxLength={10}
                required
            />
        </SettingsForm>
    );
}
