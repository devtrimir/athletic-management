import type { InertiaFormProps } from '@inertiajs/react';
import { Upload } from 'lucide-react';
import { DatePicker } from '@/components/date-picker';
import InputError from '@/components/input-error';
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
import type {
    SpecialAchievementFormData,
    SpecialAchievementFormErrors,
    SpecialAchievementRow,
    SpecialAchievementType,
} from './types';

export function SpecialAchievementFormFields({
    form,
    row,
    errors,
    clearFieldError,
}: {
    form: InertiaFormProps<SpecialAchievementFormData>;
    row?: SpecialAchievementRow;
    errors: SpecialAchievementFormErrors;
    clearFieldError: (field: keyof SpecialAchievementFormData) => void;
}) {
    const { t } = useTranslation();
    const selectedDocumentName = form.data.order_document?.name;

    return (
        <>
            <div className="grid min-w-0 gap-x-5 gap-y-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <div className="grid min-w-0 gap-2">
                    <Label>
                        {t('Achievement type')}{' '}
                        <span className="text-destructive">*</span>
                    </Label>
                    <Select
                        value={form.data.achievement_type}
                        onValueChange={(value) => {
                            form.setData(
                                'achievement_type',
                                value as SpecialAchievementType,
                            );
                            clearFieldError('achievement_type');
                        }}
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
                    <InputError message={errors.achievement_type} />
                </div>

                <div className="grid min-w-0 gap-2">
                    <Label
                        htmlFor={`special-achievement-awarded-on-${row?.id ?? 'new'}`}
                    >
                        {t('Award date')}
                    </Label>
                    <DatePicker
                        id={`special-achievement-awarded-on-${row?.id ?? 'new'}`}
                        value={form.data.awarded_on}
                        onChange={(value) => {
                            form.setData('awarded_on', value);

                            clearFieldError('awarded_on');
                        }}
                        aria-invalid={Boolean(errors.awarded_on)}
                        aria-describedby={`special-achievement-awarded-on-error-${row?.id ?? 'new'}`}
                    />
                    <InputError
                        id={`special-achievement-awarded-on-error-${row?.id ?? 'new'}`}
                        message={errors.awarded_on}
                    />
                </div>
            </div>

            <div className="grid min-w-0 gap-2">
                <Label
                    htmlFor={`special-achievement-title-${row?.id ?? 'new'}`}
                >
                    {t('Title')} <span className="text-destructive">*</span>
                </Label>
                <Input
                    id={`special-achievement-title-${row?.id ?? 'new'}`}
                    required
                    aria-invalid={Boolean(errors.title)}
                    aria-describedby={`special-achievement-title-error-${row?.id ?? 'new'}`}
                    value={form.data.title}
                    onChange={(event) => {
                        form.setData('title', event.target.value);
                        clearFieldError('title');
                    }}
                    maxLength={150}
                    placeholder={t('Example: Commendation Disc')}
                />
                <InputError
                    id={`special-achievement-title-error-${row?.id ?? 'new'}`}
                    message={errors.title}
                />
            </div>

            <div className="grid min-w-0 gap-x-5 gap-y-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <div className="grid min-w-0 gap-2">
                    <Label>{t('Issuing authority')}</Label>
                    <Input
                        value={form.data.issuing_authority}
                        onChange={(event) => {
                            form.setData(
                                'issuing_authority',
                                event.target.value,
                            );
                            clearFieldError('issuing_authority');
                        }}
                        maxLength={150}
                    />
                    <InputError message={errors.issuing_authority} />
                </div>

                <div className="grid min-w-0 gap-2">
                    <Label>{t('Order reference')}</Label>
                    <Input
                        value={form.data.order_reference}
                        onChange={(event) => {
                            form.setData('order_reference', event.target.value);
                            clearFieldError('order_reference');
                        }}
                        maxLength={100}
                    />
                    <InputError message={errors.order_reference} />
                </div>
            </div>

            <div className="grid min-w-0 gap-2">
                <Label>{t('Order document')}</Label>
                <label className="relative flex min-w-0 cursor-pointer items-start gap-3 overflow-hidden rounded-lg border border-dashed bg-muted/30 p-3 transition-colors hover:bg-muted/50">
                    <span className="mt-0.5 rounded-md bg-background p-2 text-muted-foreground shadow-sm">
                        <Upload className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium break-words">
                            {selectedDocumentName ??
                                row?.order_document?.original_name ??
                                t('Upload order document')}
                        </span>
                        <span className="mt-1 block text-xs break-words text-muted-foreground">
                            {t(
                                'PDF, JPG, PNG, or WEBP. Stored privately and available only to authorized users.',
                            )}
                        </span>
                    </span>
                    <input
                        className="sr-only"
                        type="file"
                        accept="application/pdf,image/jpeg,image/png,image/webp"
                        onChange={(event) => {
                            form.setData(
                                'order_document',
                                event.target.files?.[0] ?? null,
                            );
                            clearFieldError('order_document');
                        }}
                    />
                </label>
                {form.progress ? (
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                        <div
                            className="h-full rounded-full bg-primary transition-all"
                            style={{
                                width: `${form.progress.percentage ?? 0}%`,
                            }}
                        />
                    </div>
                ) : null}
                <InputError message={errors.order_document} />
            </div>

            <div className="grid min-w-0 gap-2">
                <Label>{t('Place')}</Label>
                <Input
                    value={form.data.place}
                    onChange={(event) => {
                        form.setData('place', event.target.value);
                        clearFieldError('place');
                    }}
                    maxLength={150}
                />
                <InputError message={errors.place} />
            </div>

            <div className="grid min-w-0 gap-2">
                <Label>{t('Remarks')}</Label>
                <Textarea
                    value={form.data.remarks}
                    onChange={(event) => {
                        form.setData('remarks', event.target.value);
                        clearFieldError('remarks');
                    }}
                    rows={3}
                />
                <InputError message={errors.remarks} />
            </div>
        </>
    );
}
