import { useForm } from '@inertiajs/react';
import { CircleDot } from 'lucide-react';
import ServiceStatusController from '@/actions/App/Http/Controllers/Settings/ServiceStatusController';
import InputError from '@/components/input-error';
import { SettingsForm } from '@/components/settings/settings-form';
import { YesNoField } from '@/components/shared/select-field';
import { TextField } from '@/components/shared/text-fields';
import { Switch } from '@/components/ui/switch';
import { useTranslation } from '@/hooks/use-translation';
import { STATUS_MODULES } from '@/lib/service-status';

export type ServiceStatus = {
    id: number;
    code: string;
    name: string;
    name_en: string | null;
    modules: string[];
    has_left: boolean;
    is_active: boolean;
    sort_order: number;
    /** Active and Inactive, which the app itself uses. */
    is_protected: boolean;
};

/** After the statuses the app starts with. */
const NEW_STATUS_ORDER = 10;

/** A switch for each module; the status is offered only where its switch is on. */
function ModuleSwitches({
    chosen,
    error,
    onChange,
}: {
    chosen: string[];
    error?: string;
    onChange: (modules: string[]) => void;
}) {
    const { t } = useTranslation();

    function setModule(module: string, isOn: boolean): void {
        const others = chosen.filter((value) => value !== module);
        onChange(isOn ? [...others, module] : others);
    }

    return (
        <fieldset className="col-span-full grid gap-2">
            <legend className="mb-2 text-sm font-medium">
                {t('Used in')} <span className="text-destructive">*</span>
            </legend>
            <div className="grid gap-2 @lg:grid-cols-3">
                {STATUS_MODULES.map(({ value, label }) => (
                    <label
                        key={value}
                        className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm hover:bg-muted/50"
                    >
                        {t(label)}
                        <Switch
                            checked={chosen.includes(value)}
                            onCheckedChange={(isOn) => setModule(value, isOn)}
                        />
                    </label>
                ))}
            </div>
            <InputError message={error} />
        </fieldset>
    );
}

/** The form shared by the new and edit pages. Without a status it adds a new one. */
export function ServiceStatusForm({ status }: { status?: ServiceStatus }) {
    const { t } = useTranslation();
    const form = useForm({
        code: status?.code ?? '',
        sort_order: String(status?.sort_order ?? NEW_STATUS_ORDER),
        name: status?.name ?? '',
        name_en: status?.name_en ?? '',
        modules: status?.modules ?? STATUS_MODULES.map(({ value }) => value),
        has_left: status?.has_left ? '1' : '0',
        is_active: (status?.is_active ?? true) ? '1' : '0',
    });

    function save(): void {
        form.submit(
            status
                ? ServiceStatusController.update(status.id)
                : ServiceStatusController.store(),
        );
    }

    return (
        <SettingsForm
            icon={CircleDot}
            title={t('Status details')}
            description={t('Name in both languages and where it is used')}
            recordName={form.data.name || t('New status')}
            submitLabel={status ? t('Save changes') : t('Create status')}
            cancelUrl={ServiceStatusController.index.url()}
            isSaving={form.processing}
            onSave={save}
        >
            <TextField
                form={form}
                name="name"
                label={t('Name')}
                placeholder="e.g. अवकाश पर"
                maxLength={100}
                wide
                required
            />
            <TextField
                form={form}
                name="name_en"
                label={t('Name (English)')}
                placeholder="e.g. On leave"
                maxLength={100}
                wide
            />
            <TextField
                form={form}
                name="code"
                label={t('Code')}
                placeholder="e.g. ON_LEAVE"
                className="font-mono uppercase placeholder:normal-case"
                maxLength={20}
                disabled={status !== undefined}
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
            {status?.is_protected ? (
                <p className="col-span-full text-sm text-muted-foreground">
                    {t(
                        'The app itself uses this status, so only its name and order can change.',
                    )}
                </p>
            ) : (
                <>
                    <ModuleSwitches
                        chosen={form.data.modules}
                        error={form.errors.modules}
                        onChange={(modules) => form.setData('modules', modules)}
                    />
                    <YesNoField
                        form={form}
                        name="has_left"
                        label={t('Has left the service')}
                    />
                    <YesNoField
                        form={form}
                        name="is_active"
                        label={t('Can be chosen')}
                    />
                    <p className="col-span-full text-sm text-muted-foreground">
                        {t(
                            'People with this status are not active. If they have left the service, athletes are listed in the Joining and Exit Log.',
                        )}
                    </p>
                </>
            )}
        </SettingsForm>
    );
}
