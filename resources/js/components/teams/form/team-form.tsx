import { Users } from 'lucide-react';
import { FormField } from '@/components/members/form/form-field';
import { OptionSelect } from '@/components/shared/achievements/option-select';
import { FormCard } from '@/components/shared/form-card';
import { FormGrid } from '@/components/shared/form-grid';
import { SelectField } from '@/components/shared/select-field';
import { TextField } from '@/components/shared/text-fields';
import { useTranslation } from '@/hooks/use-translation';
import { LocationFields } from './location-fields';
import { toOptions } from './to-options';
import type { TeamFormOptions } from './types';
import { TEAM_FORM_ID } from './use-team-form';
import type { TeamFormState } from './use-team-form';

const STATUS_OPTIONS = [
    { value: '1', label: 'Active' },
    { value: '0', label: 'Inactive' },
];

/** The form shared by the new and edit pages. A FormActionBar on the page saves it. */
export function TeamForm({
    form,
    options: { sessions, sports, districts, units },
}: {
    form: TeamFormState;
    options: TeamFormOptions;
}) {
    const { t } = useTranslation();

    return (
        <form id={TEAM_FORM_ID} onSubmit={form.submit}>
            <FormCard
                icon={Users}
                title={t('Team details')}
                description={t('Sport, session, location and name')}
            >
                <FormGrid>
                    <SelectField
                        form={form}
                        name="sport_id"
                        label={t('Sport')}
                        options={toOptions(sports)}
                        placeholder={t('Select sport')}
                        wide
                        required
                    />
                    <SelectField
                        form={form}
                        name="session_id"
                        label={t('Session')}
                        options={toOptions(sessions)}
                        placeholder={t('Select session')}
                        wide
                        required
                    />
                    <LocationFields
                        form={form}
                        units={units}
                        districts={districts}
                    />
                    <TextField
                        form={form}
                        name="name"
                        label={t('Team name')}
                        maxLength={100}
                        wide
                        required
                    />
                    <FormField
                        label={t('Status')}
                        htmlFor="is_active"
                        required
                        error={form.errors.is_active}
                    >
                        <OptionSelect
                            id="is_active"
                            className="w-full"
                            value={form.data.is_active ? '1' : '0'}
                            options={STATUS_OPTIONS}
                            onChange={(value) =>
                                form.setData('is_active', value === '1')
                            }
                        />
                    </FormField>
                </FormGrid>
            </FormCard>
        </form>
    );
}
