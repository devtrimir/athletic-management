import { useState } from 'react';
import { ParticipationMediaSheet } from '@/components/members/media/participation-media-sheet';
import { useAuthorization } from '@/hooks/use-authorization';
import { useTranslation } from '@/hooks/use-translation';
import { EditParticipantDialog } from '../edit-participant-dialog';
import { EventRecordDialog } from '../record/event-record-dialog';
import { RemoveParticipantDialog } from '../remove-participant-dialog';
import type { RemovalTarget } from '../remove-participant-dialog';
import type { RoleFilter } from '../role-filter';
import { RoleFilterButtons } from '../role-filter-buttons';
import type { EventDetails, ParticipationRow } from '../types';
import { individualRows, teamRows } from './participant-rows';
import type { ParticipantRow } from './participant-rows';
import { ParticipantsTable } from './participants-table';

/** The participants with their results, and the dialogs opened from a row. */
export function ParticipantsList({
    participations,
    tournamentId,
    event,
}: {
    participations: ParticipationRow[];
    tournamentId: number;
    event: EventDetails;
}) {
    const { t } = useTranslation();
    const { can } = useAuthorization();
    const [role, setRole] = useState<RoleFilter>('all');
    const [editing, setEditing] = useState<ParticipationRow | null>(null);
    const [recordOf, setRecordOf] = useState<ParticipationRow | null>(null);
    const [removing, setRemoving] = useState<RemovalTarget | null>(null);
    const [photosOf, setPhotosOf] = useState<ParticipantRow | null>(null);
    const canUpload = can('media.upload');
    const canDelete = can('media.delete');
    const isTeamEvent = event.event_type === 'team';
    const toRows = isTeamEvent ? teamRows : individualRows;
    const coachCount = toRows(participations, 'coaches').length;

    if (participations.length === 0) {
        return (
            <p className="py-8 text-center text-sm text-muted-foreground">
                {t('No participants yet.')}
            </p>
        );
    }

    function askToRemove({ participation, member }: ParticipantRow): void {
        setRemoving({
            participationId: participation.id,
            player: isTeamEvent
                ? { id: member.id, name: member.full_name }
                : undefined,
        });
    }

    return (
        <>
            {coachCount > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pb-3">
                    <span className="mr-1 text-xs font-medium text-muted-foreground">
                        {t('Filter')}:
                    </span>
                    <RoleFilterButtons
                        value={role}
                        onChange={setRole}
                        athleteCount={toRows(participations, 'players').length}
                        coachCount={coachCount}
                        compact
                    />
                </div>
            )}
            <ParticipantsTable
                rows={toRows(participations, role)}
                editLabel={
                    isTeamEvent ? t('Edit medal') : t('Edit participant')
                }
                canChangePhotos={canUpload || canDelete}
                onShowPhotos={setPhotosOf}
                onEdit={({ result }) => setEditing(result)}
                onRecord={({ result }) => setRecordOf(result)}
                onRemove={askToRemove}
            />

            {editing && (
                <EditParticipantDialog
                    participation={editing}
                    tournamentId={tournamentId}
                    event={event}
                    onClose={() => setEditing(null)}
                />
            )}
            {recordOf && (
                <EventRecordDialog
                    participation={recordOf}
                    athleteName={recordOf.member?.full_name}
                    tournamentId={tournamentId}
                    event={event}
                    onClose={() => setRecordOf(null)}
                />
            )}
            <RemoveParticipantDialog
                target={removing}
                tournamentId={tournamentId}
                eventId={event.id}
                onClose={() => setRemoving(null)}
            />
            {photosOf && (
                <ParticipationMediaSheet
                    participationId={photosOf.participation.id}
                    memberName={photosOf.member.full_name}
                    open
                    onOpenChange={() => setPhotosOf(null)}
                    canUpload={canUpload}
                    canDelete={canDelete}
                />
            )}
        </>
    );
}
