import { Link } from '@inertiajs/react';
import { ArrowLeft, CalendarCheck, FileCheck2 } from 'lucide-react';
import ExternalCoachingAssignmentController from '@/actions/App/Http/Controllers/ExternalCoachingAssignmentController';
import Heading from '@/components/heading';
import { FormCard } from '@/components/shared/form-card';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { AssigneeFields } from './assignee-fields';
import { ModeAndStatusFields } from './mode-and-status-fields';
import { PermissionFields } from './permission-fields';
import { ScheduleFields } from './schedule-fields';
import { TrainingDaysField } from './training-days-field';
import type { AssignmentFormOptions, EditableAssignment } from './types';
import { useAssignmentForm } from './use-assignment-form';

/** The form shared by the new and edit pages. */
export function AssignmentForm({
    title,
    description,
    options,
    assignment,
}: {
    title: string;
    description: string;
    options: AssignmentFormOptions;
    /** Left out when adding a new one. */
    assignment?: EditableAssignment;
}) {
    const { t } = useTranslation();
    const form = useAssignmentForm(assignment);
    const listUrl = ExternalCoachingAssignmentController.index.url();

    return (
        <div className="min-w-0 space-y-6 overflow-x-hidden">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                <Heading title={title} description={description} />
                <Button asChild variant="outline">
                    <Link href={listUrl}>
                        <ArrowLeft className="size-4" />
                        {t('Back')}
                    </Link>
                </Button>
            </div>

            <form onSubmit={form.submit} className="space-y-4">
                <FormCard
                    icon={CalendarCheck}
                    title={t('Assignment details')}
                    description={t(
                        'Search by PNO or name, then set coach, venue, sport, and schedule.',
                    )}
                    className="space-y-6"
                >
                    <AssigneeFields form={form} options={options} />
                    <ScheduleFields
                        form={form}
                        datesLocked={assignment?.has_attendances === true}
                    />
                    <TrainingDaysField
                        value={form.data.training_days}
                        error={form.errors.training_days}
                        onChange={(days) =>
                            form.setField('training_days', days)
                        }
                    />
                    <ModeAndStatusFields form={form} options={options} />
                </FormCard>

                <FormCard
                    icon={FileCheck2}
                    title={t('Permission document')}
                    description={t(
                        'Upload the permission order or approval document. Files are stored privately.',
                    )}
                    className="space-y-5"
                >
                    <PermissionFields
                        form={form}
                        storedDocument={assignment?.permission_document}
                    />
                </FormCard>

                <div className="flex justify-end gap-2">
                    <Button asChild variant="outline">
                        <Link href={listUrl}>{t('Cancel')}</Link>
                    </Button>
                    <Button type="submit" disabled={form.processing}>
                        {form.processing ? t('Saving...') : t('Save')}
                    </Button>
                </div>
            </form>
        </div>
    );
}
