import { useForm } from '@inertiajs/react';
import { Building } from 'lucide-react';
import OrganizationController from '@/actions/App/Http/Controllers/Settings/OrganizationController';
import { SettingsForm } from '@/components/settings/settings-form';
import { TextField } from '@/components/shared/text-fields';
import { useTranslation } from '@/hooks/use-translation';

export type OrganisationNames = {
    display_name_en: string | null;
    display_name_hi: string | null;
};

export function OrganisationForm({
    names,
    fallback,
}: {
    names: OrganisationNames;
    /** The name in use while none is saved. */
    fallback: string;
}) {
    const { t } = useTranslation();
    const form = useForm({
        display_name_en: names.display_name_en ?? '',
        display_name_hi: names.display_name_hi ?? '',
    });

    return (
        <SettingsForm
            icon={Building}
            title={t('Organisation name')}
            description={t('Name in both languages')}
            recordName={form.data.display_name_en || t('Organisation')}
            submitLabel={t('Save')}
            // Opening the page again brings back the saved names.
            cancelUrl={OrganizationController.edit.url()}
            isSaving={form.processing}
            onSave={() => form.submit(OrganizationController.update())}
        >
            <TextField
                form={form}
                name="display_name_en"
                label={t('Name (English)')}
                placeholder={fallback}
                maxLength={150}
                wide
                required
            />
            <TextField
                form={form}
                name="display_name_hi"
                label={t('Name (Hindi)')}
                maxLength={150}
                wide
                required
            />
        </SettingsForm>
    );
}
