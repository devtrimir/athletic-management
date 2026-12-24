import { DatePicker } from '@/components/date-picker';
import InputError from '@/components/input-error';
import { FormField } from '@/components/members/form/form-field';
import type { ConfidentialDocument } from '@/components/shared/confidential-document-preview';
import { ConfidentialDocumentUpload } from '@/components/shared/confidential-document-upload';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTranslation } from '@/hooks/use-translation';
import type { CertificationForm } from './use-certification-form';

function AttachmentField({
    form: { data, setData, errors },
    currentFile,
}: {
    form: CertificationForm;
    currentFile: ConfidentialDocument | null;
}) {
    const { t } = useTranslation();
    const currentFileNote =
        currentFile &&
        t('Current file: :name — choose a file to replace').replace(
            ':name',
            currentFile.original_name ?? t('Document'),
        );

    return (
        <div className="grid gap-2 sm:col-span-2">
            <Label>{t('Attachment')}</Label>
            <ConfidentialDocumentUpload
                title={data.attachment?.name ?? t('Upload attachment')}
                note={currentFileNote ?? undefined}
                onChange={(event) =>
                    setData('attachment', event.target.files?.[0] ?? null)
                }
            />
            <InputError message={errors.attachment} />
        </div>
    );
}

export function CertificationFormFields({
    form,
    currentFile,
}: {
    form: CertificationForm;
    /** The stored file, which stays unless a new one is chosen. */
    currentFile: ConfidentialDocument | null;
}) {
    const { t } = useTranslation();
    const { data, setData, errors } = form;

    return (
        <div className="grid gap-4 py-4 sm:grid-cols-2">
            <FormField
                label={t('Name')}
                htmlFor="certification_name"
                required
                error={errors.name}
            >
                <Input
                    id="certification_name"
                    value={data.name}
                    onChange={(event) => setData('name', event.target.value)}
                    required
                />
            </FormField>
            <FormField
                label={t('Type')}
                htmlFor="certification_type"
                error={errors.certificate_type}
            >
                <Input
                    id="certification_type"
                    value={data.certificate_type}
                    onChange={(event) =>
                        setData('certificate_type', event.target.value)
                    }
                />
            </FormField>
            <FormField
                label={t('Issuer')}
                htmlFor="certification_issuer"
                error={errors.issuer}
            >
                <Input
                    id="certification_issuer"
                    value={data.issuer}
                    onChange={(event) => setData('issuer', event.target.value)}
                />
            </FormField>
            <FormField
                label={t('Issued')}
                htmlFor="certification_issued_at"
                error={errors.issued_at}
            >
                <DatePicker
                    id="certification_issued_at"
                    value={data.issued_at}
                    onChange={(value) => setData('issued_at', value)}
                />
            </FormField>
            <AttachmentField form={form} currentFile={currentFile} />
        </div>
    );
}
