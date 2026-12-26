import { FormField } from '@/components/members/form/form-field';
import { CheckboxField } from '@/components/shared/checkbox-field';
import type { ConfidentialDocument } from '@/components/shared/confidential-document-preview';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from '@/hooks/use-translation';
import { PermissionDocumentField } from './permission-document-field';
import type { AssignmentFormState } from './use-assignment-form';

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
            <FormField
                label={t('Permission reference')}
                htmlFor="permission_reference_number"
                wide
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

            <CheckboxField
                label={t('Let the coach view this history after training ends')}
                help={t(
                    'Once the assignment is completed, cancelled or expired, the coach can still open the attendance and performance history, read-only. Off by default.',
                )}
                checked={data.coach_history_access}
                onChange={(checked) =>
                    setField('coach_history_access', checked)
                }
            />

            <FormField
                label={t('Remarks')}
                htmlFor="remarks"
                wide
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
