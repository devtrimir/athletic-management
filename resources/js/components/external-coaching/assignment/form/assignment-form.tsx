import { CalendarCheck, FileCheck2 } from 'lucide-react';
import { FormCard } from '@/components/shared/form-card';
import { FormGrid } from '@/components/shared/form-grid';
import { useTranslation } from '@/hooks/use-translation';
import { AssigneeFields } from './assignee-fields';
import { ModeAndStatusFields } from './mode-and-status-fields';
import { PermissionFields } from './permission-fields';
import { ScheduleFields } from './schedule-fields';
import { TrainingDaysField } from './training-days-field';
import type { AssignmentFormOptions, EditableAssignment } from './types';
import { ASSIGNMENT_FORM_ID } from './use-assignment-form';
import type { AssignmentFormState } from './use-assignment-form';

/** The form shared by the new and edit pages. A FormActionBar on the page saves it. */
export function AssignmentForm({
    form,
    options,
    assignment,
}: {
    form: AssignmentFormState;
    options: AssignmentFormOptions;
    /** Left out when adding a new one. */
    assignment?: EditableAssignment;
}) {
    const { t } = useTranslation();

    return (
        <form
            id={ASSIGNMENT_FORM_ID}
            onSubmit={form.submit}
            className="space-y-6"
        >
            <FormCard
                icon={CalendarCheck}
                title={t('Assignment details')}
                description={t(
                    'Search by PNO or name, then set coach, venue, sport, and schedule.',
                )}
            >
                <FormGrid>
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
                </FormGrid>
            </FormCard>

            <FormCard
                icon={FileCheck2}
                title={t('Permission document')}
                description={t(
                    'Upload the permission order or approval document. Files are stored privately.',
                )}
            >
                <FormGrid>
                    <PermissionFields
                        form={form}
                        storedDocument={assignment?.permission_document}
                    />
                </FormGrid>
            </FormCard>
        </form>
    );
}
