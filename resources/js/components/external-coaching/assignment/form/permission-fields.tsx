import { FormField } from '@/components/members/form/form-field';
import type { ConfidentialDocument } from '@/components/shared/confidential-document-preview';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from '@/hooks/use-translation';
import { PermissionDocumentField } from './permission-document-field';
import type { AssignmentFormState } from './use-assignment-form';

function HistoryAccessField({
    checked,
    onChange,
}: {
    checked: boolean;
    onChange: (checked: boolean) => void;
}) {
    const { t } = useTranslation();

    return (
        <label className="flex items-start gap-3 rounded-lg border bg-muted/30 px-4 py-3">
            <Checkbox
                checked={checked}
                onCheckedChange={(next) => onChange(next === true)}
                className="mt-0.5"
            />
            <span className="grid gap-0.5">
                <span className="text-sm font-medium">
                    {t('Let the coach view this history after training ends')}
                </span>
                <span className="text-xs text-muted-foreground">
                    {t(
                        'Once the assignment is completed, cancelled or expired, the coach can still open the attendance and performance history, read-only. Off by default.',
                    )}
                </span>
            </span>
        </label>
    );
}

export function PermissionFields({
    form,
    storedDocument,
}: {
    form: AssignmentFormState;
    storedDocument?: ConfidentialDocument | null;
}) {
    const { t } = useTranslation();
    const { data, errors, setField } = form;

    return (
        <>
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <FormField
                    label={t('Permission reference')}
                    htmlFor="permission_reference_number"
                    error={errors.permission_reference_number}
                >
                    <Input
                        id="permission_reference_number"
                        value={data.permission_reference_number}
                        onChange={(event) =>
                            setField(
                                'permission_reference_number',
                                event.target.value,
                            )
                        }
                    />
                </FormField>
                <PermissionDocumentField
                    form={form}
                    storedDocument={storedDocument}
                />
            </div>

            <HistoryAccessField
                checked={data.coach_history_access}
                onChange={(checked) =>
                    setField('coach_history_access', checked)
                }
            />

            <FormField
                label={t('Remarks')}
                htmlFor="remarks"
                error={errors.remarks}
            >
                <Textarea
                    id="remarks"
                    rows={3}
                    value={data.remarks}
                    onChange={(event) =>
                        setField('remarks', event.target.value)
                    }
                />
            </FormField>
        </>
    );
}
