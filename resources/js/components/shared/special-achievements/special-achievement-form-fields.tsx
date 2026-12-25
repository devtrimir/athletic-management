import { DatePicker } from '@/components/date-picker';
import InputError from '@/components/input-error';
import { FormField } from '@/components/members/form/form-field';
import { FieldRow } from '@/components/shared/achievements/achievement-dialog';
import { ConfidentialDocumentUpload } from '@/components/shared/confidential-document-upload';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from '@/hooks/use-translation';
import { SPECIAL_ACHIEVEMENT_TYPES, typeLabel } from './types';
import type { SpecialAchievementRow, SpecialAchievementType } from './types';
import type { SpecialAchievementForm } from './use-special-achievement-form';

function OrderDocumentField({
    form: { data, errors, progress, setField },
    row,
}: {
    form: SpecialAchievementForm;
    row?: SpecialAchievementRow;
}) {
    const { t } = useTranslation();

    return (
        <div className="grid min-w-0 gap-2">
            <Label>{t('Order document')}</Label>
            <ConfidentialDocumentUpload
                title={
                    data.order_document?.name ??
                    row?.order_document?.original_name ??
                    t('Upload order document')
                }
                onChange={(event) =>
                    setField('order_document', event.target.files?.[0] ?? null)
                }
            />
            {progress ? (
                <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${progress.percentage ?? 0}%` }}
                    />
                </div>
            ) : null}
            <InputError message={errors.order_document} />
        </div>
    );
}

export function SpecialAchievementFormFields({
    form,
    row,
}: {
    form: SpecialAchievementForm;
    row?: SpecialAchievementRow;
}) {
    const { t } = useTranslation();
    const { data, errors, setField } = form;
    const rowKey = row?.id ?? 'new';

    return (
        <>
            <FieldRow>
                <FormField
                    label={t('Achievement type')}
                    required
                    error={errors.achievement_type}
                >
                    <Select
                        value={data.achievement_type}
                        onValueChange={(value) =>
                            setField(
                                'achievement_type',
                                value as SpecialAchievementType,
                            )
                        }
                    >
                        <SelectTrigger>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {SPECIAL_ACHIEVEMENT_TYPES.map((type) => (
                                <SelectItem key={type} value={type}>
                                    {typeLabel(type, t)}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </FormField>

                <FormField
                    label={t('Award date')}
                    htmlFor={`special-achievement-awarded-on-${rowKey}`}
                    error={errors.awarded_on}
                    errorId={`special-achievement-awarded-on-error-${rowKey}`}
                >
                    <DatePicker
                        id={`special-achievement-awarded-on-${rowKey}`}
                        value={data.awarded_on}
                        onChange={(value) => setField('awarded_on', value)}
                        aria-invalid={Boolean(errors.awarded_on)}
                        aria-describedby={`special-achievement-awarded-on-error-${rowKey}`}
                    />
                </FormField>
            </FieldRow>

            <FormField
                label={t('Title')}
                htmlFor={`special-achievement-title-${rowKey}`}
                required
                error={errors.title}
                errorId={`special-achievement-title-error-${rowKey}`}
            >
                <Input
                    id={`special-achievement-title-${rowKey}`}
                    required
                    aria-invalid={Boolean(errors.title)}
                    aria-describedby={`special-achievement-title-error-${rowKey}`}
                    value={data.title}
                    onChange={(event) => setField('title', event.target.value)}
                    maxLength={150}
                    placeholder={t('Example: Commendation Disc')}
                />
            </FormField>

            <FieldRow>
                <FormField
                    label={t('Issuing authority')}
                    error={errors.issuing_authority}
                >
                    <Input
                        value={data.issuing_authority}
                        onChange={(event) =>
                            setField('issuing_authority', event.target.value)
                        }
                        maxLength={150}
                    />
                </FormField>

                <FormField
                    label={t('Order reference')}
                    error={errors.order_reference}
                >
                    <Input
                        value={data.order_reference}
                        onChange={(event) =>
                            setField('order_reference', event.target.value)
                        }
                        maxLength={100}
                    />
                </FormField>
            </FieldRow>

            <OrderDocumentField form={form} row={row} />

            <FormField label={t('Place')} error={errors.place}>
                <Input
                    value={data.place}
                    onChange={(event) => setField('place', event.target.value)}
                    maxLength={150}
                />
            </FormField>

            <FormField label={t('Remarks')} error={errors.remarks}>
                <Textarea
                    value={data.remarks}
                    onChange={(event) =>
                        setField('remarks', event.target.value)
                    }
                    rows={3}
                />
            </FormField>
        </>
    );
}
