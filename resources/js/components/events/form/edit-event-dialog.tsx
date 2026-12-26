import type { FormEvent } from 'react';
import { update as updateEvent } from '@/actions/App/Http/Controllers/EventController';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import { EventFormFields } from './event-form-fields';
import { savedEventValues } from './event-form-values';
import { OfficialEventField } from './official-event-field';
import type { EditableEvent, EventFormOptions } from './types';
import { useEventForm } from './use-event-form';

const FORM_ID = 'edit-event-form';

export function EditEventDialog({
    open,
    onOpenChange,
    tournamentId,
    event,
    options,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    tournamentId: number;
    event: EditableEvent;
    options: EventFormOptions;
}) {
    const { t } = useTranslation();
    const form = useEventForm({
        initialValues: savedEventValues(event),
        eventVariants: options.eventVariants,
    });

    function handleSubmit(submitEvent: FormEvent): void {
        submitEvent.preventDefault();
        form.patch(
            updateEvent.url({ tournament: tournamentId, event: event.id }),
            {
                onSuccess: () => {
                    form.reset();
                    onOpenChange(false);
                },
            },
        );
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-3xl">
                <DialogHeader>
                    <DialogTitle>{t('Edit event')}</DialogTitle>
                    <DialogDescription>{event.name}</DialogDescription>
                </DialogHeader>
                <form id={FORM_ID} onSubmit={handleSubmit}>
                    <EventFormFields form={form} options={options}>
                        <OfficialEventField
                            form={form}
                            eventVariants={options.eventVariants}
                        />
                    </EventFormFields>
                </form>
                <DialogFooter>
                    <Button
                        variant="outline"
                        type="button"
                        onClick={() => onOpenChange(false)}
                    >
                        {t('Cancel')}
                    </Button>
                    <Button
                        type="submit"
                        form={FORM_ID}
                        disabled={form.processing}
                    >
                        {form.processing ? t('Saving…') : t('Save changes')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
