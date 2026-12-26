import type { ReactNode } from 'react';
import { Combobox } from '@/components/combobox';
import { FormField } from '@/components/members/form/form-field';
import { namedItems } from '@/components/members/form/options';
import { FormGrid } from '@/components/shared/form-grid';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
    isAdding = false,
    children,
}: {
    form: EventFormState;
    options: EventFormOptions;
    isAdding?: boolean;
    children: ReactNode;
}) {
    const { t } = useTranslation();
    const { data, errors } = form;
    const isOfficial = data.event_mode === 'official';
    // Several official events can be added at once, each with its own type and participants.
    const usesOwnEntryRules = isAdding && isOfficial;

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
            {!usesOwnEntryRules && <EntryRulesFields form={form} />}

            {isOfficial ? children : <ProvisionalFields form={form} />}
        </FormGrid>
    );
}

function EntryRulesFields({
    form: { data, errors, update },
}: {
    form: EventFormState;
}) {
    const { t } = useTranslation();
    const isOfficial = data.event_mode === 'official';

    return (
        <>
            <FormField
                label={t('Event type')}
                htmlFor="event_type"
                required={!isOfficial}
                error={errors.event_type}
            >
                <Select
                    value={data.event_type}
                    onValueChange={(value) =>
                        update({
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
            <FormField
                label={t('Participants per entry')}
                htmlFor="event_participants_required"
                error={errors.participants_required}
            >
                <Input
                    id="event_participants_required"
                    type="number"
                    min={1}
                    value={data.participants_required}
                    onChange={(event) =>
                        update({ participants_required: event.target.value })
                    }
                    placeholder={
                        isOfficial
                            ? t('Auto from variant (optional)')
                            : undefined
                    }
                />
                <p className="text-xs text-muted-foreground">
                    {t(
                        'For team events this is players per team. For individual events this is total participant limit.',
                    )}
                </p>
            </FormField>
        </>
    );
}
