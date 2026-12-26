import { Form, Link } from '@inertiajs/react';
import { Save } from 'lucide-react';
import { Fragment, useState } from 'react';
import { store } from '@/actions/App/Http/Controllers/ExternalCoach/ExternalCoachPerformanceUpdateController';
import { FormField } from '@/components/members/form/form-field';
import { Button } from '@/components/ui/button';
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
import { dashboard } from '@/routes/external-coach';
import { ATHLETE_FIELD, AthletePicker } from '../../portal/athlete-picker';
import { TodayField } from '../../portal/today-field';
import type { PortalAssignment } from '../../portal/types';

export function PerformanceForm({
    assignments,
    assignmentId,
    onAssignmentChange,
    performanceLevels,
}: {
    assignments: PortalAssignment[];
    assignmentId: string;
    onAssignmentChange: (assignmentId: string) => void;
    performanceLevels: string[];
}) {
    const { t } = useTranslation();
    const [fieldsKey, setFieldsKey] = useState(0);

    /**
     * Inertia keeps this page after a save. Without this, the notes for one
     * athlete would still be filled in for the next. A new key empties the fields.
     */
    function startNewUpdate(): void {
        onAssignmentChange('');
        setFieldsKey((key) => key + 1);
    }

    return (
        <Form
            {...store.form()}
            onSuccess={startNewUpdate}
            className="h-fit min-w-0 space-y-5 overflow-hidden rounded-lg border bg-card p-4 shadow-sm sm:p-5"
        >
            {({ errors, processing }) => (
                <Fragment key={fieldsKey}>
                    <div className="border-b pb-4">
                        <h2 className="text-sm font-semibold">
                            {t('Submit update')}
                        </h2>
                        <p className="text-xs text-muted-foreground">
                            {t(
                                'Choose an assigned athlete and record the current training progress.',
                            )}
                        </p>
                    </div>

                    <FormField
                        label={t('Assigned athlete')}
                        htmlFor={ATHLETE_FIELD}
                        error={errors[ATHLETE_FIELD]}
                    >
                        <AthletePicker
                            assignments={assignments}
                            value={assignmentId}
                            onChange={onAssignmentChange}
                            searchPlaceholder={t(
                                'Search by athlete, PNO, or sport',
                            )}
                        />
                    </FormField>

                    <div className="grid gap-4">
                        <TodayField
                            name="update_date"
                            error={errors.update_date}
                        />
                        <div className="sm:max-w-40">
                            <ScoreField error={errors.performance_score} />
                        </div>
                    </div>

                    <LevelField
                        levels={performanceLevels}
                        error={errors.performance_level}
                    />

                    <FormField
                        label={t('Training summary')}
                        htmlFor="training_summary"
                        error={errors.training_summary}
                    >
                        <Textarea
                            id="training_summary"
                            name="training_summary"
                            required
                            rows={5}
                            placeholder={t('What was trained today?')}
                        />
                    </FormField>

                    <FormField
                        label={t('Improvement notes')}
                        htmlFor="improvement_notes"
                        error={errors.improvement_notes}
                    >
                        <Textarea
                            id="improvement_notes"
                            name="improvement_notes"
                            rows={3}
                            placeholder={t(
                                'Observed improvement, concern, or next correction',
                            )}
                        />
                    </FormField>

                    <div className="sticky bottom-0 flex flex-col-reverse gap-2 border-t bg-card/95 py-3 backdrop-blur sm:static sm:flex-row sm:justify-end sm:bg-transparent sm:pt-4 sm:backdrop-blur-none">
                        <Button
                            asChild
                            variant="outline"
                            className="w-full sm:w-auto"
                        >
                            <Link href={dashboard.url()}>{t('Cancel')}</Link>
                        </Button>
                        <Button
                            type="submit"
                            disabled={processing || assignmentId === ''}
                            className="w-full sm:w-auto"
                        >
                            <Save className="size-4" />
                            {t('Submit update')}
                        </Button>
                    </div>
                </Fragment>
            )}
        </Form>
    );
}

function ScoreField({ error }: { error?: string }) {
    const { t } = useTranslation();

    return (
        <FormField label={t('Score')} htmlFor="performance_score" error={error}>
            <div className="relative">
                <Input
                    id="performance_score"
                    name="performance_score"
                    type="number"
                    min="1"
                    max="10"
                    placeholder="1-10"
                    className="pr-10"
                />
                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-muted-foreground">
                    /10
                </span>
            </div>
        </FormField>
    );
}

function LevelField({ levels, error }: { levels: string[]; error?: string }) {
    const { t } = useTranslation();

    return (
        <FormField
            label={t('Performance level')}
            htmlFor="performance_level"
            error={error}
        >
            <Select name="performance_level">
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
