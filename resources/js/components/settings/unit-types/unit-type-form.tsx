import { useForm } from '@inertiajs/react';
import { Tags } from 'lucide-react';
import UnitTypeController from '@/actions/App/Http/Controllers/Settings/UnitTypeController';
import { SettingsForm } from '@/components/settings/settings-form';
import { YesNoField } from '@/components/shared/select-field';
import { TextField } from '@/components/shared/text-fields';
import { useTranslation } from '@/hooks/use-translation';

export type UnitType = {
    id: number;
    code: string;
    name: string;
    name_en: string | null;
    is_active: boolean;
    sort_order: number;
};

/** The form shared by the new and edit pages. Without a unit type it adds a new one. */
export function UnitTypeForm({ unitType }: { unitType?: UnitType }) {
    const { t } = useTranslation();
    const form = useForm({
        code: unitType?.code ?? '',
        sort_order: String(unitType?.sort_order ?? 0),
        name: unitType?.name ?? '',
        name_en: unitType?.name_en ?? '',
        is_active: (unitType?.is_active ?? true) ? '1' : '0',
    });

    function save(): void {
        form.submit(
            unitType
                ? UnitTypeController.update(unitType.id)
                : UnitTypeController.store(),
        );
    }

    return (
        <SettingsForm
            icon={Tags}
            title={t('Unit type details')}
            description={t('Name in both languages, code and order')}
            recordName={form.data.name || t('New unit type')}
            submitLabel={unitType ? t('Save changes') : t('Create unit type')}
            cancelUrl={UnitTypeController.index.url()}
            isSaving={form.processing}
            onSave={save}
        >
            <TextField
                form={form}
                name="name"
                label={t('Name')}
                placeholder="e.g. पीएसी"
                maxLength={100}
                wide
                required
            />
            <TextField
                form={form}
                name="name_en"
                label={t('Name (English)')}
                placeholder="e.g. PAC"
                maxLength={100}
                wide
            />
            <TextField
                form={form}
                name="code"
                label={t('Code')}
                placeholder="e.g. PAC"
                className="font-mono"
                maxLength={50}
                required
            />
            <TextField
                form={form}
                name="sort_order"
                label={t('Order')}
                type="number"
                min={0}
                required
            />
            <YesNoField form={form} name="is_active" label={t('Active')} />
        </SettingsForm>
    );
}
