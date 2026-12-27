import type { ComponentProps } from 'react';
import { FormField } from '@/components/shared/form-field';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from '@/hooks/use-translation';

/** What the coach reports about an athlete. */
export type PerformanceReport = {
    performance_level: string | null;
    performance_score: number | null;
    training_summary: string;
    improvement_notes: string | null;
    injury_or_fitness_notes: string | null;
    next_focus: string | null;
};

/** The fields of a report: empty for the coach, filled in for a correction. */
export function ReportFields({
    report,
    levels,
    errors,
}: {
    report?: PerformanceReport;
    levels: string[];
    errors: Partial<Record<keyof PerformanceReport, string>>;
}) {
    const { t } = useTranslation();

    return (
        <>
            <ScoreField
                defaultValue={report?.performance_score}
                error={errors.performance_score}
            />
            <LevelField
                levels={levels}
                defaultValue={report?.performance_level}
                error={errors.performance_level}
            />
            <NotesField
                name="training_summary"
                label={t('Training summary')}
                required
                rows={5}
                placeholder={t('What was trained today?')}
                defaultValue={report?.training_summary}
                error={errors.training_summary}
            />
            <NotesField
                name="improvement_notes"
                label={t('Improvement notes')}
                placeholder={t(
                    'Observed improvement, concern, or next correction',
                )}
                defaultValue={report?.improvement_notes}
                error={errors.improvement_notes}
            />
            <NotesField
                name="injury_or_fitness_notes"
                label={t('Injury or fitness notes')}
                defaultValue={report?.injury_or_fitness_notes}
                error={errors.injury_or_fitness_notes}
            />
            <NotesField
                name="next_focus"
                label={t('Next focus')}
                defaultValue={report?.next_focus}
                error={errors.next_focus}
            />
        </>
    );
}

function NotesField({
    name,
    label,
    defaultValue,
    error,
    ...textarea
}: {
    name: string;
    label: string;
    defaultValue?: string | null;
    error?: string;
} & Pick<ComponentProps<'textarea'>, 'required' | 'rows' | 'placeholder'>) {
    return (
        <FormField
            label={label}
            htmlFor={name}
            required={textarea.required}
            error={error}
        >
            <Textarea
                id={name}
                name={name}
                rows={3}
                defaultValue={defaultValue ?? undefined}
                {...textarea}
            />
        </FormField>
    );
}

function ScoreField({
    defaultValue,
    error,
}: {
    defaultValue?: number | null;
    error?: string;
}) {
    const { t } = useTranslation();

    return (
        <FormField label={t('Score')} htmlFor="performance_score" error={error}>
            <div className="relative sm:max-w-40">
                <Input
                    id="performance_score"
                    name="performance_score"
                    type="number"
                    min="1"
                    max="10"
                    placeholder="1-10"
                    defaultValue={defaultValue ?? undefined}
                    className="pr-10"
                />
                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-muted-foreground">
                    /10
                </span>
            </div>
        </FormField>
    );
}

function LevelField({
    levels,
    defaultValue,
    error,
}: {
    levels: string[];
    defaultValue?: string | null;
    error?: string;
}) {
    const { t } = useTranslation();

    return (
        <FormField
            label={t('Performance level')}
            htmlFor="performance_level"
            error={error}
        >
            <Select
                name="performance_level"
                defaultValue={defaultValue ?? undefined}
            >
                <SelectTrigger id="performance_level" className="w-full">
                    <SelectValue placeholder={t('Select level')} />
                </SelectTrigger>
                <SelectContent>
                    {levels.map((level) => (
                        <SelectItem key={level} value={level}>
                            {t(level)}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </FormField>
    );
}
