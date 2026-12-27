import { useForm } from '@inertiajs/react';
import { BriefcaseIcon } from 'lucide-react';
import DesignationController from '@/actions/App/Http/Controllers/Settings/DesignationController';
import { SettingsForm } from '@/components/settings/settings-form';
import { SelectField, YesNoField } from '@/components/shared/select-field';
import { TextField } from '@/components/shared/text-fields';
import { useTranslation } from '@/hooks/use-translation';

export type MappedRank = { id: number; code: string; name: string };

export type Designation = {
    id: number;
    code: string;
    name: string;
    short_name: string | null;
    designation_order: number;
    mapped_rank_code: string | null;
    designation_type: string | null;
    is_active: boolean;
};

/** The form shared by the new and edit pages. Without a designation it adds a new one. */
export function DesignationForm({
    designation,
    ranks,
}: {
    designation?: Designation;
    ranks: MappedRank[];
}) {
    const { t } = useTranslation();
    const form = useForm({
        code: designation?.code ?? '',
        designation_order: String(designation?.designation_order ?? ''),
        name: designation?.name ?? '',
        short_name: designation?.short_name ?? '',
        mapped_rank_code: designation?.mapped_rank_code ?? '',
        designation_type: designation?.designation_type ?? '',
        is_active: (designation?.is_active ?? true) ? '1' : '0',
    });

    function save(): void {
        form.submit(
            designation
                ? DesignationController.update(designation.id)
                : DesignationController.store(),
        );
    }

    return (
        <SettingsForm
            icon={BriefcaseIcon}
            title={t('Designation details')}
            description={t('Name, order and matching rank')}
            recordName={form.data.name || t('New designation')}
            submitLabel={
                designation ? t('Save changes') : t('Create designation')
            }
            cancelUrl={DesignationController.index.url()}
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
                name="designation_order"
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
                name="mapped_rank_code"
                label={t('Mapped rank')}
                options={ranks.map((rank) => ({
                    value: rank.code,
                    label: rank.name,
                }))}
                placeholder={t('Select rank')}
            />
            <TextField
                form={form}
                name="designation_type"
                label={t('Designation type')}
                maxLength={100}
            />
            <YesNoField form={form} name="is_active" label={t('Active')} />
        </SettingsForm>
    );
}
