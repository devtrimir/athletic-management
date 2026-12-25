import { FormField } from '@/components/members/form/form-field';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useTranslation } from '@/hooks/use-translation';
import { GENDER_CLASSES, genderClassLabel } from '@/lib/events';
import { DEFAULT_PROVISIONAL_REASON } from './event-form-values';
import type { EventFormState } from './use-event-form';

/** Details typed by hand, for an event that is missing from the master data. */
export function ProvisionalFields({
    form: { data, errors, update },
}: {
    form: EventFormState;
}) {
    const { t } = useTranslation();

    return (
        <>
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 @lg:col-span-2 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
                {t(
                    'Use provisional entry only when the official event is not available in sport master data.',
                )}
            </div>
            <FormField
                label={t('Gender')}
                htmlFor="event_gender_class"
                required
                error={errors.gender_class}
            >
                <Select
                    value={data.gender_class}
                    onValueChange={(value) => update({ gender_class: value })}
                >
                    <SelectTrigger id="event_gender_class">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {GENDER_CLASSES.map((genderClass) => (
                            <SelectItem key={genderClass} value={genderClass}>
                                {genderClassLabel(genderClass, t)}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </FormField>
            <FormField
                label={t('Event name')}
                htmlFor="event_name"
                required
                wide
                error={errors.name}
            >
                <Input
                    id="event_name"
                    value={data.name}
                    onChange={(event) => update({ name: event.target.value })}
                    maxLength={255}
                    required
                />
            </FormField>
            <FormField
                label={t('Discipline')}
                htmlFor="event_discipline"
                error={errors.discipline}
            >
                <Input
                    id="event_discipline"
                    value={data.discipline}
                    onChange={(event) =>
                        update({ discipline: event.target.value })
                    }
                    maxLength={255}
                />
            </FormField>
            <FormField
                label={t('Weight category')}
                htmlFor="event_weight_category"
                error={errors.weight_category}
            >
                <Input
                    id="event_weight_category"
                    value={data.weight_category}
                    onChange={(event) =>
                        update({ weight_category: event.target.value })
                    }
                    maxLength={100}
                />
            </FormField>
            <FormField
                label={t('Reason')}
                htmlFor="event_provisional_reason"
                required
                wide
                error={errors.provisional_reason}
            >
                <Input
                    id="event_provisional_reason"
                    value={data.provisional_reason}
                    onChange={(event) =>
                        update({ provisional_reason: event.target.value })
                    }
                    maxLength={1000}
                    placeholder={t(DEFAULT_PROVISIONAL_REASON)}
                />
            </FormField>
        </>
    );
}
