import { Deferred } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useTranslation } from '@/hooks/use-translation';
import { AddParticipantsDialog } from '../add-participants/add-participants-dialog';
import type { EventShowProps } from '../page-props';
import { ParticipantsList } from './participants-list';

export function ParticipantsSection({
    tournamentId,
    event,
    participations,
    participantCandidates,
    participantFilterOptions,
}: { tournamentId: number } & Pick<
    EventShowProps,
    | 'event'
    | 'participations'
    | 'participantCandidates'
    | 'participantFilterOptions'
>) {
    const { t } = useTranslation();
    const [addOpen, setAddOpen] = useState(false);

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-base font-semibold">
                        {t('Participants')}
                    </h2>
                    {participations && (
                        <ParticipantCount
                            count={
                                participations.filter(({ member }) => member)
                                    .length
                            }
                        />
                    )}
                </div>
                <Button size="sm" onClick={() => setAddOpen(true)}>
                    <Plus className="mr-1.5 h-4 w-4" />
                    {t('Add participant')}
                </Button>
            </div>

            <Deferred
                data="participations"
                fallback={<Skeleton className="h-40 w-full rounded-xl" />}
            >
                <ParticipantsList
                    participations={participations ?? []}
                    tournamentId={tournamentId}
                    event={event}
                />
            </Deferred>

            <AddParticipantsDialog
                open={addOpen}
                onClose={() => setAddOpen(false)}
                tournamentId={tournamentId}
                event={event}
                candidateTeams={participantCandidates}
                filterOptions={participantFilterOptions}
            />
        </div>
    );
}

function ParticipantCount({ count }: { count: number }) {
    const { t } = useTranslation();

    return (
        <p className="text-sm text-muted-foreground">
            {count} {t(count === 1 ? 'participant' : 'participants')}
        </p>
    );
}
