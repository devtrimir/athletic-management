import { useForm } from '@inertiajs/react';
import { Building2 } from 'lucide-react';
import UnitController from '@/actions/App/Http/Controllers/Settings/UnitController';
import { SettingsForm } from '@/components/settings/settings-form';
import { SelectField } from '@/components/shared/select-field';
import { TextField } from '@/components/shared/text-fields';
import { useTranslation } from '@/hooks/use-translation';
import { DistrictField } from './district-field';
import type { DistrictOption } from './district-field';

export type Unit = {
    id: number;
    name: string;
    unit_type_id: number;
    commandant: string | null;
    district_id: number | null;
};

/** The lists of the server that the form offers. */
export type UnitFormOptions = {
    districts: DistrictOption[];
    unitTypes: { id: number; name: string; name_en: string | null }[];
};

/** The form shared by the new and edit pages. Without a unit it adds a new one. */
export function UnitForm({
    unit,
    districts,
    unitTypes,
}: UnitFormOptions & { unit?: Unit }) {
    const { t } = useTranslation();
    const form = useForm({
        name: unit?.name ?? '',
        unit_type_id: String(unit?.unit_type_id ?? ''),
        commandant: unit?.commandant ?? '',
        district_id: String(unit?.district_id ?? ''),
    });

    function save(): void {
        form.submit(
            unit ? UnitController.update(unit.id) : UnitController.store(),
        );
    }

    return (
        <SettingsForm
            icon={Building2}
            title={t('Unit details')}
            description={t('Name, type, commandant and district')}
            recordName={form.data.name || t('New unit')}
            submitLabel={unit ? t('Save changes') : t('Create unit')}
            cancelUrl={UnitController.index.url()}
            isSaving={form.processing}
            onSave={save}
        >
            <TextField
                form={form}
                name="name"
                label={t('Name')}
                placeholder="e.g. प्रथम वाहिनी पीएसी"
                maxLength={100}
                wide
                required
            />
            <SelectField
                form={form}
                name="unit_type_id"
                label={t('Unit type')}
                options={unitTypes.map((unitType) => ({
                    value: String(unitType.id),
                    label: unitType.name_en ?? unitType.name,
                }))}
                placeholder={t('Select a type')}
                wide
                required
            />
            <TextField
                form={form}
                name="commandant"
                label={t('Commandant')}
                placeholder={t('Officer name')}
                maxLength={100}
                wide
            />
            <DistrictField
                districts={districts}
                value={form.data.district_id}
                error={form.errors.district_id}
                onChange={(id) => form.setData('district_id', id)}
            />
        </SettingsForm>
    );
}
