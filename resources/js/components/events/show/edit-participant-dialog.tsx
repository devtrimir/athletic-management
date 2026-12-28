import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { update as updateParticipant } from '@/actions/App/Http/Controllers/EventParticipantController';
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
import { ParticipantResultFields } from './participant-result-fields';
import type { ParticipantResult } from './participant-result-fields';
import type { EventDetails, ParticipationRow } from './types';

const FORM_ID = 'edit-participant-form';

/** Changes the result of one participant, or of the whole team in a team event. */
export function EditParticipantDialog({
    participation,
    tournamentId,
    event,
    onClose,
}: {
    participation: ParticipationRow;
    tournamentId: number;
    event: EventDetails;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const isTeamEvent = event.event_type === 'team';
    const { achievement } = participation;
    const form = useForm<ParticipantResult>({
        position: String(participation.position ?? ''),
        medal_type: achievement?.medal_type ?? '',
        remarks: achievement?.remarks ?? '',
    });
    const saveLabel = isTeamEvent ? t('Save medal') : t('Save changes');

    function submit(formEvent: FormEvent): void {
        formEvent.preventDefault();
        form.patch(
            updateParticipant.url({
                tournament: tournamentId,
                event: event.id,
                participation: participation.id,
            }),
            {
                // Loads the list at once. Without it the list is unmounted while
                // it loads again, which closes this dialog and hides the errors.
                only: ['event', 'participations', 'participantCandidates'],
                onSuccess: onClose,
            },
        );
    }

    return (
        <Dialog open onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {isTeamEvent
                            ? t('Team medal result')
                            : t('Edit participant')}
                    </DialogTitle>
                    <DialogDescription>
                        {isTeamEvent
                            ? t(
                                  'This medal is assigned to the team result (not individual players) and applies to all players in this lineup.',
                              )
                            : participation.member?.full_name}
                    </DialogDescription>
                </DialogHeader>
                <form id={FORM_ID} onSubmit={submit}>
                    <ParticipantResultFields
                        data={form.data}
                        errors={form.errors}
                        onChange={(patch) =>
                            form.setData((data) => ({ ...data, ...patch }))
                        }
                        isTeamEvent={isTeamEvent}
                    />
                    {!achievement && (
                        <p className="mt-3 text-xs text-muted-foreground">
                            {t(
                                'After the medal is saved, you can add a record below it.',
                            )}
                        </p>
                    )}
                </form>
                <DialogFooter>
                    <Button variant="outline" type="button" onClick={onClose}>
                        {t('Cancel')}
                    </Button>
                    <Button
                        type="submit"
                        form={FORM_ID}
                        disabled={form.processing}
                    >
                        {form.processing ? t('Saving…') : saveLabel}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
