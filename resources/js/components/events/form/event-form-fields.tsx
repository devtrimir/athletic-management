import type { ReactNode } from 'react';
import { Combobox } from '@/components/combobox';
import { FormField } from '@/components/members/form/form-field';
import { namedItems } from '@/components/members/form/options';
import { FormGrid } from '@/components/shared/form-grid';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useTranslation } from '@/hooks/use-translation';
import { ProvisionalFields } from './provisional-fields';
import type { EventFormOptions } from './types';
import type { EventFormState } from './use-event-form';

/**
 * The fields shared by the add and edit dialogs. `children` is how official
 * events are chosen: several when adding, one when editing.
 */
export function EventFormFields({
    form,
    options: { sports, eventVariants },
    participantsField,
    children,
}: {
    form: EventFormState;
    options: EventFormOptions;
    participantsField?: ReactNode;
    children: ReactNode;
}) {
    const { t } = useTranslation();
    const { data, errors } = form;
    const isOfficial = data.event_mode === 'official';

    return (
        <FormGrid>
            <div className="flex rounded-lg border bg-muted/20 p-1 @lg:col-span-2">
                <Button
                    type="button"
                    variant={isOfficial ? 'default' : 'ghost'}
                    className="flex-1"
                    disabled={eventVariants.length === 0}
                    onClick={form.chooseOfficial}
                >
                    {t('Official event')}
                </Button>
                <Button
                    type="button"
                    variant={isOfficial ? 'ghost' : 'default'}
                    className="flex-1"
                    onClick={form.chooseProvisional}
                >
                    {t('Provisional event')}
                </Button>
            </div>

            <FormField
                label={t('Sport')}
                htmlFor="event_sport_id"
                required
                error={errors.sport_id}
            >
                <Combobox
                    id="event_sport_id"
                    value={data.sport_id}
                    onValueChange={form.selectSport}
                    items={namedItems(sports)}
                    placeholder={t('Select sport')}
                    searchPlaceholder={t('Search sports…')}
                />
            </FormField>
            <FormField
                label={t('Event type')}
                htmlFor="event_type"
                required={!isOfficial}
                error={errors.event_type}
            >
                <Select
                    value={data.event_type}
                    onValueChange={(value) =>
                        form.update({
                            event_type:
                                value === 'team' ? 'team' : 'individual',
                        })
                    }
                >
                    <SelectTrigger id="event_type">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="individual">
                            {t('Individual')}
                        </SelectItem>
                        <SelectItem value="team">{t('Team')}</SelectItem>
                    </SelectContent>
                </Select>
            </FormField>
            {participantsField}

            {isOfficial ? children : <ProvisionalFields form={form} />}
        </FormGrid>
    );
}
