import { FormField } from '@/components/shared/form-field';
import { useTranslation } from '@/hooks/use-translation';
import { WEEKDAYS } from '@/lib/external-coaching';
import { translateValue } from '@/lib/translate-value';
import { cn } from '@/lib/utils';

export function TrainingDaysField({
    value,
    error,
    onChange,
}: {
    value: string[];
    error?: string;
    onChange: (days: string[]) => void;
}) {
    const { t } = useTranslation();

    function toggle(day: string): void {
        if (value.includes(day)) {
            onChange(value.filter((chosen) => chosen !== day));

            return;
        }

        onChange([...value, day]);
    }

    return (
        <div className="col-span-full">
            <FormField label={t('Training days')} error={error}>
                <div className="grid grid-cols-2 gap-2 @lg:grid-cols-4 @4xl:grid-cols-7">
                    {WEEKDAYS.map((day) => (
                        <label
                            key={day}
                            className={cn(
                                'flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm transition-colors',
                                value.includes(day) &&
                                    'border-primary/40 bg-primary/8 text-primary',
                            )}
                        >
                            <input
                                type="checkbox"
                                className="size-4"
                                checked={value.includes(day)}
                                onChange={() => toggle(day)}
                            />
                            <span>{translateValue(day, t)}</span>
                        </label>
                    ))}
                </div>
            </FormField>
        </div>
    );
}
