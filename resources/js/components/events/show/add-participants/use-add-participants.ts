import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { store as storeParticipants } from '@/actions/App/Http/Controllers/EventParticipantController';
import { useIdSelection } from '@/hooks/use-id-selection';
import type { CandidateTeam, EventDetails } from '../types';
import { EMPTY_FILTER, matchesFilter } from './candidate-filter';
import type { CandidateFilter } from './candidate-filter';

/** Filters, chosen people and saving of the "Add participants" dialog. */
export function useAddParticipants({
    tournamentId,
    event,
    allTeams,
    onSaved,
}: {
    tournamentId: number;
    event: EventDetails;
    allTeams: CandidateTeam[];
    onSaved: () => void;
}) {
    const isTeamEvent = event.event_type === 'team';
    const [filter, setFilter] = useState<CandidateFilter>(EMPTY_FILTER);
    const [chosenTeamId, setChosenTeamId] = useState<number | null>(null);
    const selection = useIdSelection();
    const { errors, processing, transform, post } = useForm({});

    const teams = allTeams.filter((team) => team.members.length > 0);
    // A team event takes players of one team. A single team needs no choice.
    const onlyTeamId = teams.length === 1 ? teams[0].id : null;
    const teamId = isTeamEvent ? (chosenTeamId ?? onlyTeamId) : null;
    const teamChoice = teams.filter((team) => team.id === teamId);
    const offeredTeams = teamChoice.length > 0 ? teamChoice : teams;
    const visibleTeams = offeredTeams
        .map((team) => ({
            ...team,
            members: team.members.filter((member) =>
                matchesFilter(member, filter),
            ),
        }))
        // A team event keeps showing its team, even when nobody matches.
        .filter((team) => isTeamEvent || team.members.length > 0);
    const visible = visibleTeams.flatMap((team) => team.members);
    // The filter only changes what is shown, so hidden people stay selected.
    const selected = offeredTeams
        .flatMap((team) => team.members)
        .filter(({ id }) => selection.ids.has(id));
    const canSave = selected.length > 0 && (!isTeamEvent || teamId !== null);

    function chooseTeam(id: number): void {
        setChosenTeamId(id);
        selection.clear();
    }

    function save(): void {
        if (!canSave) {
            return;
        }

        const ids = [...selection.ids];

        transform(() => ({
            participants: isTeamEvent
                ? [
                      {
                          team_id: teamId,
                          player_ids: ids.filter((id) => id > 0),
                          coach_ids: ids.filter((id) => id < 0).map(Math.abs),
                      },
                  ]
                : selected.map(({ id, team_id }) =>
                      id > 0
                          ? { member_id: id, team_id }
                          : { coach_id: Math.abs(id), team_id },
                  ),
        }));
        post(
            storeParticipants.url({
                tournament: tournamentId,
                event: event.id,
            }),
            { onSuccess: onSaved },
        );
    }

    return {
        isTeamEvent,
        teams,
        chosenTeamId,
        chooseTeam,
        everyone: teams.flatMap((team) => team.members),
        visibleTeams,
        visible,
        selected,
        selection,
        filter,
        changeFilter: (patch: Partial<CandidateFilter>) =>
            setFilter((current) => ({ ...current, ...patch })),
        resetFilter: () => setFilter(EMPTY_FILTER),
        error: Object.values<string>(errors)[0],
        processing,
        canSave: canSave && !processing,
        save,
    };
}

export type AddParticipants = ReturnType<typeof useAddParticipants>;
