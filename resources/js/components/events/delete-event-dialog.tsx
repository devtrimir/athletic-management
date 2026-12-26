import { useForm } from '@inertiajs/react';
import { destroy as destroyEvent } from '@/actions/App/Http/Controllers/EventController';
import { ConfirmationDialog } from '@/components/confirmation-dialog';
import { useTranslation } from '@/hooks/use-translation';

/** Asks before deleting an event. It is open while there is an `eventId`. */
export function DeleteEventDialog({
    tournamentId,
    eventId,
    onClose,
}: {
    tournamentId: number;
    eventId: number | null;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const { delete: destroy, processing } = useForm({});

    function deleteEvent(): void {
        if (eventId === null) {
            return;
        }

        destroy(
            destroyEvent.url({ tournament: tournamentId, event: eventId }),
            { onSuccess: onClose },
        );
    }

    return (
        <ConfirmationDialog
            variant="destructive"
            open={eventId !== null}
            onOpenChange={(open) => !open && onClose()}
            title={t('Delete event')}
            description={t(
                'This will permanently delete the event and all its participations. This action cannot be undone.',
            )}
            confirmLabel={t('Delete event')}
            onConfirm={deleteEvent}
            processing={processing}
        />
    );
}
