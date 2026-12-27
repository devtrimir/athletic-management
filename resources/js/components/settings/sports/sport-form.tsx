import { useForm } from '@inertiajs/react';
import { Trophy } from 'lucide-react';
import SportController from '@/actions/App/Http/Controllers/Settings/SportController';
import { SettingsForm } from '@/components/settings/settings-form';
import { SelectField } from '@/components/shared/select-field';
import { TextField } from '@/components/shared/text-fields';
import { useTranslation } from '@/hooks/use-translation';

const CATEGORY_OPTIONS = [
    { value: 'INDIVIDUAL', label: 'Individual' },
    { value: 'TEAM', label: 'Team' },
    { value: 'COMBAT', label: 'Combat' },
    { value: 'WATER', label: 'Water' },
];

export type EditableSport = { id: number; name: string; category: string };

/** The form shared by the new and edit pages. Without a sport it adds a new one. */
export function SportForm({ sport }: { sport?: EditableSport }) {
    const { t } = useTranslation();
    const form = useForm({
        name: sport?.name ?? '',
        category: sport?.category ?? '',
    });

    function save(): void {
        form.submit(
            sport ? SportController.update(sport.id) : SportController.store(),
        );
    }

    return (
        <SettingsForm
            icon={Trophy}
            title={t('Sport details')}
            description={t('Name and category')}
            recordName={form.data.name || t('New sport')}
            submitLabel={sport ? t('Save changes') : t('Create sport')}
            cancelUrl={SportController.index.url()}
            isSaving={form.processing}
            onSave={save}
        >
            <TextField
                form={form}
                name="name"
                label={t('Name')}
                placeholder="e.g. हॉकी"
                maxLength={100}
                wide
                required
            />
            <SelectField
                form={form}
                name="category"
                label={t('Category')}
                options={CATEGORY_OPTIONS}
                placeholder={t('Select a category')}
                required
            />
        </SettingsForm>
    );
}
