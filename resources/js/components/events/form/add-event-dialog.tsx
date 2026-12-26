import { Plus } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { FormEvent } from 'react';
import { store as storeEvent } from '@/actions/App/Http/Controllers/EventController';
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
import { newEventValues } from './event-form-values';
import { OfficialEventsPicker } from './official-events-picker';
import type { EventFormOptions, NamedItem } from './types';
import { useEventForm } from './use-event-form';

const FORM_ID = 'add-event-form';

export function AddEventDialog({
    open,
    onOpenChange,
    tournament,
    options,
    addedVariantIds,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    tournament: { id: number; sport: NamedItem | null };
    options: EventFormOptions;
    /** Official events that the tournament already has. */
    addedVariantIds: number[];
}) {
    const { t } = useTranslation();
    const { eventVariants } = options;
    const form = useEventForm({
        initialValues: newEventValues(
            tournament.sport?.id,
            eventVariants.length > 0,
        ),
        eventVariants,
    });
    const bodyRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (open) {
            bodyRef.current?.scrollTo({ top: 0, behavior: 'auto' });
        }
    }, [open]);

    function handleSubmit(event: FormEvent): void {
        event.preventDefault();
        // Official events get their type and participants from the master data.
        form.transform((data) =>
            data.event_mode === 'official'
                ? { ...data, event_type: '', participants_required: '' }
                : data,
        );
        form.post(storeEvent.url(tournament.id), {
            onSuccess: () => {
                form.reset();
                onOpenChange(false);
            },
        });
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-hidden sm:max-w-3xl">
                <DialogHeader>
                    <DialogTitle>{t('Add event')}</DialogTitle>
                    <DialogDescription>
                        {t('Add a new event to this tournament.')}
                    </DialogDescription>
                </DialogHeader>
                <div
                    ref={bodyRef}
                    className="max-h-[calc(90vh-11rem)] overflow-y-auto pr-1"
                >
                    <form id={FORM_ID} onSubmit={handleSubmit}>
                        <EventFormFields form={form} options={options} isAdding>
                            <OfficialEventsPicker
                                form={form}
                                eventVariants={eventVariants}
                                addedVariantIds={addedVariantIds}
                            />
                        </EventFormFields>
                    </form>
                </div>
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
                        <Plus className="mr-1.5 h-4 w-4" />
                        {form.processing ? t('Saving…') : t('Add event')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
