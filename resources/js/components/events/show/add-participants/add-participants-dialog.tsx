import { Plus } from 'lucide-react';
import type { FormEvent } from 'react';
import { Badge } from '@/components/ui/badge';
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
import { genderClassLabel } from '@/lib/events';
import type {
    CandidateTeam,
    EventDetails,
    ParticipantFilterOptions,
} from '../types';
import { CandidateFilters } from './candidate-filters';
import { CandidateRoster } from './candidate-roster';
import { useAddParticipants } from './use-add-participants';

const FORM_ID = 'add-participant-form';

type AddParticipantsProps = {
    tournamentId: number;
    event: EventDetails;
    /** Not there yet while the server is still loading the teams. */
    candidateTeams?: CandidateTeam[];
    filterOptions: ParticipantFilterOptions;
};

export function AddParticipantsDialog({
    open,
    onClose,
    ...props
}: AddParticipantsProps & { open: boolean; onClose: () => void }) {
    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="flex h-[92vh] max-h-[92vh] max-w-3xl flex-col overflow-hidden sm:max-w-3xl">
                {/* Inside the content, so that closing also clears the choices. */}
                <AddParticipantsForm {...props} onClose={onClose} />
            </DialogContent>
        </Dialog>
    );
}

function AddParticipantsForm({
    tournamentId,
    event,
    candidateTeams,
    filterOptions: { levels },
    onClose,
}: AddParticipantsProps & { onClose: () => void }) {
    const { t } = useTranslation();
    const adding = useAddParticipants({
        tournamentId,
        event,
        allTeams: candidateTeams ?? [],
        onSaved: onClose,
    });

    function submit(formEvent: FormEvent): void {
        formEvent.preventDefault();
        adding.save();
    }

    return (
        <>
            <EventHeader event={event} />
            <form
                id={FORM_ID}
                onSubmit={submit}
                className="flex min-h-0 flex-1 flex-col"
            >
                <CandidateFilters
                    adding={adding}
                    levels={levels}
                    playersAreOptional={Boolean(event.participants_required)}
                />
                <CandidateRoster
                    adding={adding}
                    levels={levels}
                    sportName={event.sport?.name}
                    isLoading={candidateTeams === undefined}
                    hasTeams={Boolean(candidateTeams?.length)}
                />
            </form>
            <DialogFooter className="mt-auto flex shrink-0 flex-col gap-2 border-t bg-background px-5 py-4 shadow-[0_-1px_0_0_theme(colors.border)] sm:flex-row sm:justify-end sm:gap-2">
                <Button variant="outline" type="button" onClick={onClose}>
                    {t('Cancel')}
                </Button>
                <Button type="submit" form={FORM_ID} disabled={!adding.canSave}>
                    <Plus className="mr-1.5 h-4 w-4" />
                    <SubmitLabel adding={adding} />
                </Button>
            </DialogFooter>
        </>
    );
}

function SubmitLabel({
    adding: { processing, isTeamEvent, selected },
}: {
    adding: ReturnType<typeof useAddParticipants>;
}) {
    const { t } = useTranslation();

    if (processing) {
        return t('Saving…');
    }

    if (isTeamEvent) {
        return t('Add participants');
    }

    return t('Add :count participants').replace(
        ':count',
        String(selected.length),
    );
}

function EventHeader({ event }: { event: EventDetails }) {
    const { t } = useTranslation();
    const gender = genderClassLabel(event.gender_class, t);
    const details = [event.discipline, event.weight_category, gender]
        .filter(Boolean)
        .join(' · ');

    return (
        <DialogHeader className="border-b px-5 py-4 pr-12">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                    <DialogTitle>{t('Add participants')}</DialogTitle>
                    <DialogDescription>
                        <span className="font-medium">{event.name}</span>
                        {event.event_source !== 'provisional' && (
                            <span className="ml-1 block text-xs text-muted-foreground">
                                ({details})
                            </span>
                        )}
                    </DialogDescription>
                </div>
                <div className="mr-1 flex shrink-0 flex-wrap justify-end gap-1.5">
                    {event.sport && (
                        <Badge variant="secondary">{event.sport.name}</Badge>
                    )}
                    <Badge variant="outline">{gender}</Badge>
                </div>
            </div>
        </DialogHeader>
    );
}
