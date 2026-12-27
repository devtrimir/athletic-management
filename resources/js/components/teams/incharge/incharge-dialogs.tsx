import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import type { InchargeOption } from '../show/types';
import { DateField, TextField } from './incharge-fields';
import { InchargeFormDialog } from './incharge-form-dialog';
import { InchargeLink } from './incharge-link';
import { InchargeSelect } from './incharge-select';
import type { CurrentIncharge } from './types';
import type { InchargeForm } from './use-incharge-form';

function SaveButton({ form }: { form: InchargeForm }) {
    const { t } = useTranslation();

    return (
        <Button type="submit" disabled={form.isSaving}>
            {t('Save')}
        </Button>
    );
}

export function AssignInchargeDialog({
    form,
    incharges,
}: {
    form: InchargeForm;
    incharges: InchargeOption[];
}) {
    const { t } = useTranslation();

    return (
        <InchargeFormDialog
            form={form}
            title={t('Assign team prabhari')}
            description={t('Provide official incharge details for this team.')}
            submitButton={<SaveButton form={form} />}
        >
            <InchargeSelect form={form} incharges={incharges} />
            <div className="grid gap-4 sm:grid-cols-2">
                <DateField
                    form={form}
                    field="assigned_at"
                    label={t('Assigned on')}
                />
                <TextField
                    form={form}
                    field="assignment_reason"
                    label={t('Assignment reason')}
                />
                <TextField
                    form={form}
                    field="remarks"
                    label={t('Remarks')}
                    className="sm:col-span-2"
                />
            </div>
        </InchargeFormDialog>
    );
}

export function ChangeInchargeDialog({
    form,
    incharges,
}: {
    form: InchargeForm;
    incharges: InchargeOption[];
}) {
    const { t } = useTranslation();

    return (
        <InchargeFormDialog
            form={form}
            title={t('Change team prabhari')}
            description={t(
                'Update this team prabhari record and keep history.',
            )}
            submitButton={<SaveButton form={form} />}
        >
            <InchargeSelect form={form} incharges={incharges} />
            <div className="grid gap-4 sm:grid-cols-2">
                <DateField
                    form={form}
                    field="assigned_at"
                    label={t('Change effective on')}
                />
                <TextField
                    form={form}
                    field="assignment_reason"
                    label={t('Assignment reason')}
                />
                <TextField
                    form={form}
                    field="removal_reason"
                    label={t('Removal reason')}
                />
                <TextField form={form} field="remarks" label={t('Remarks')} />
            </div>
        </InchargeFormDialog>
    );
}

export function RemoveInchargeDialog({
    form,
    current,
}: {
    form: InchargeForm;
    current: CurrentIncharge | null;
}) {
    const { t } = useTranslation();

    return (
        <InchargeFormDialog
            form={form}
            title={t('Remove team prabhari')}
            description={t(
                'Remove the active incharge with a removal reason and date.',
            )}
            className="sm:max-w-xl"
            submitButton={
                <Button
                    type="submit"
                    variant="destructive"
                    disabled={form.isSaving}
                >
                    {t('Confirm')}
                </Button>
            }
        >
            {current && (
                <div className="rounded-lg border bg-muted/30 px-3 py-2">
                    <p className="text-sm font-medium">
                        <InchargeLink
                            inchargeId={current.incharge_id}
                            text={current.full_name}
                        />
                    </p>
                    <p className="text-xs text-muted-foreground">
                        {[current.pno, current.rank]
                            .filter(Boolean)
                            .join(' · ')}
                    </p>
                </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
                <DateField
                    form={form}
                    field="removed_at"
                    label={t('Removed on')}
                />
                <TextField
                    form={form}
                    field="removal_reason"
                    label={t('Removal reason')}
                />
                <TextField
                    form={form}
                    field="remarks"
                    label={t('Remarks')}
                    className="sm:col-span-2"
                />
            </div>
        </InchargeFormDialog>
    );
}
