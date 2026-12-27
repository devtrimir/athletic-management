import { useForm } from '@inertiajs/react';
import { Shield } from 'lucide-react';
import RoleController from '@/actions/App/Http/Controllers/Settings/RoleController';
import { SettingsForm } from '@/components/settings/settings-form';
import { TextField } from '@/components/shared/text-fields';
import { useTranslation } from '@/hooks/use-translation';

export function NewRoleForm() {
    const { t } = useTranslation();
    const form = useForm({ code: '', name_hi: '', name_en: '' });

    return (
        <SettingsForm
            icon={Shield}
            title={t('Role details')}
            description={t('Name in both languages and code')}
            recordName={form.data.name_en || t('New role')}
            submitLabel={t('Create role')}
            cancelUrl={RoleController.index.url()}
            isSaving={form.processing}
            onSave={() => form.submit(RoleController.store())}
        >
            <TextField
                form={form}
                name="name_hi"
                label={t('Name (Hindi)')}
                wide
                required
            />
            <TextField
                form={form}
                name="name_en"
                label={t('Name (English)')}
                wide
                required
            />
            <TextField
                form={form}
                name="code"
                label={t('Code')}
                help={t('Lowercase letters, numbers, and underscores only.')}
                placeholder="e.g. team_lead"
                autoComplete="off"
                wide
                required
            />
        </SettingsForm>
    );
}
