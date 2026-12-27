import { useForm } from '@inertiajs/react';
import { destroy as destroyParticipant } from '@/actions/App/Http/Controllers/EventParticipantController';
import { ConfirmationDialog } from '@/components/confirmation-dialog';
import { useTranslation } from '@/hooks/use-translation';

export type RemovalTarget = {
    participationId: number;
    /** Only in a team event, where one player leaves the lineup. */
    player?: { id: number; name: string };
};

/** Asks before removing a participant. It is open while there is a `target`. */
export function RemoveParticipantDialog({
    target,
    tournamentId,
    eventId,
    onClose,
}: {
    target: RemovalTarget | null;
    tournamentId: number;
    eventId: number;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const { delete: destroy, transform, processing } = useForm({});
    const player = target?.player;

    function removeParticipant(): void {
        if (!target) {
            return;
        }

        transform(() => (player ? { member_id: player.id } : {}));
        destroy(
            destroyParticipant.url({
                tournament: tournamentId,
                event: eventId,
                participation: target.participationId,
            }),
            { onSuccess: onClose },
        );
    }

    return (
        <ConfirmationDialog
            variant="destructive"
            open={target !== null}
            onOpenChange={(open) => !open && onClose()}
            title={t('Remove participant')}
            description={
                player
                    ? t(
                          'This will remove :name from this team lineup. The team participation will stay for the remaining players.',
                      ).replace(':name', player.name)
                    : t(
                          'This will permanently delete the participation and any medal record. This action cannot be undone.',
                      )
            }
            confirmLabel={t('Remove')}
            onConfirm={removeParticipant}
            processing={processing}
        />
    );
}
