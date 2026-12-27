import { useForm } from '@inertiajs/react';
import { CalendarDays } from 'lucide-react';
import SportSessionController from '@/actions/App/Http/Controllers/Settings/SportSessionController';
import { SettingsForm } from '@/components/settings/settings-form';
import { CheckboxField } from '@/components/shared/checkbox-field';
import { TextField } from '@/components/shared/text-fields';
import { useTranslation } from '@/hooks/use-translation';

export type SportSession = {
    id: number;
    name: string;
    start_year: number;
    end_year: number;
    is_current: boolean;
};

/** The form shared by the new and edit pages. Without a session it adds a new one. */
export function SessionForm({ session }: { session?: SportSession }) {
    const { t } = useTranslation();
    const form = useForm({
        name: session?.name ?? '',
        start_year: String(session?.start_year ?? ''),
        end_year: String(session?.end_year ?? ''),
        is_current: session?.is_current ?? false,
    });

    function save(): void {
        form.submit(
            session
                ? SportSessionController.update(session.id)
                : SportSessionController.store(),
        );
    }

    return (
        <SettingsForm
            icon={CalendarDays}
            title={t('Session details')}
            description={t('Name and years of the session')}
            recordName={form.data.name || t('New sport session')}
            submitLabel={session ? t('Save changes') : t('Create session')}
            cancelUrl={SportSessionController.index.url()}
            isSaving={form.processing}
            onSave={save}
        >
            <TextField
                form={form}
                name="name"
                label={t('Name')}
                placeholder="e.g. 2024-2025"
                maxLength={10}
                wide
                required
            />
            <TextField
                form={form}
                name="start_year"
                label={t('Start year')}
                type="number"
                min={2000}
                max={2100}
                required
            />
            <TextField
                form={form}
                name="end_year"
                label={t('End year')}
                type="number"
                min={2000}
                max={2100}
                required
            />
            <CheckboxField
                label={t('Mark as current session')}
                help={t('Only one session can be current at a time.')}
                checked={form.data.is_current}
                error={form.errors.is_current}
                onChange={(checked) => form.setData('is_current', checked)}
            />
        </SettingsForm>
    );
}
