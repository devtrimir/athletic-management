import { matchesRole } from '../role-filter';
import type { RoleFilter } from '../role-filter';
import type { ParticipationMember, ParticipationRow } from '../types';

/** One line of the table: one person, and the result shown for them. */
export type ParticipantRow = {
    participation: ParticipationRow;
    member: ParticipationMember;
    /** In a team event, the result of the team's first participant. */
    result: ParticipationRow;
    /** Rows the result cells cover; 0 when the row above already covers this one. */
    resultRowSpan: number;
};

/** Everyone in the order of the server. */
export function individualRows(
    participations: ParticipationRow[],
    role: RoleFilter,
): ParticipantRow[] {
    return visibleParticipants(participations, role).map((participant) => ({
        ...participant,
        result: participant.participation,
        resultRowSpan: 1,
    }));
}

/** Everyone grouped by team, with one result per team. */
export function teamRows(
    participations: ParticipationRow[],
    role: RoleFilter,
): ParticipantRow[] {
    return groupByTeam(participations).flatMap((group) => {
        const [result] = group;
        const participants = visibleParticipants(group, role);

        return participants.map((participant, index) => ({
            ...participant,
            result,
            resultRowSpan: resultRowSpan(result, index, participants.length),
        }));
    });
}

function resultRowSpan(
    result: ParticipationRow,
    index: number,
    teamSize: number,
): number {
    // People without a team do not belong together, so each has cells of their own.
    if (!result.team) {
        return 1;
    }

    return index === 0 ? teamSize : 0;
}

/** Leaves out participations whose athlete was deleted. */
function visibleParticipants(
    participations: ParticipationRow[],
    role: RoleFilter,
): Pick<ParticipantRow, 'participation' | 'member'>[] {
    return participations.flatMap((participation) => {
        const { member } = participation;

        return member && matchesRole(member, role)
            ? [{ participation, member }]
            : [];
    });
}

function groupByTeam(participations: ParticipationRow[]): ParticipationRow[][] {
    const groups = new Map<number | undefined, ParticipationRow[]>();

    participations.forEach((participation) => {
        const teamId = participation.team?.id;
        groups.set(teamId, [...(groups.get(teamId) ?? []), participation]);
    });

    return [...groups.values()];
}
