import { coachRoleLabel } from '@/lib/coach';
import type {
    Coach,
    SportOption,
    SportTeamGroupRow,
    TeamCoach,
    TeamCoachRow,
} from './types';

type Translate = (key: string) => string;
type Assignment = NonNullable<Coach['current_assignments']>[number];

function toTeamCoach(
    coach: Coach,
    team: string,
    role: string,
    order: number,
): TeamCoach {
    return {
        id: coach.id,
        rank: coach.rank_master?.name ?? coach.rank_master?.short_name ?? null,
        pno: coach.pno,
        full_name: coach.full_name,
        mobile: coach.mobile,
        email: coach.email,
        gender: coach.gender,
        blood_group: coach.blood_group,
        posting: [coach.unit?.name, coach.district?.name]
            .filter(Boolean)
            .join(' - '),
        details: coach,
        team,
        role,
        roleOrder: order,
        nis_master_name: coach.nis_master?.name ?? null,
        photo_path: coach.photo_path,
        member_id: coach.member_id,
        member: coach.member,
    };
}

/** Head coaches first, then assistants, then the rest. */
function roleOrder(role: string | null | undefined): number {
    const normalizedRole = (role ?? '').toLowerCase();

    if (normalizedRole.includes('head')) {
        return 0;
    }

    return normalizedRole.includes('assistant') ? 1 : 2;
}

function compareCoaches(left: TeamCoach, right: TeamCoach): number {
    return (
        left.roleOrder - right.roleOrder ||
        (left.rank ?? '-').localeCompare(right.rank ?? '-')
    );
}

function sportIdOf({ team }: Assignment): number {
    return team?.sport?.id ?? team?.sport_id ?? 0;
}

function groupByTeam(
    coaches: Coach[],
    sports: SportOption[],
    t: Translate,
): SportTeamGroupRow[] {
    const sportNames = new Map(sports.map(({ id, name }) => [id, name]));
    const teams = new Map<string, SportTeamGroupRow>();
    const unassigned: SportTeamGroupRow[] = [];

    function teamGroup(assignment: Assignment): SportTeamGroupRow {
        const sportId = sportIdOf(assignment);
        const key = `${sportId}-${assignment.team?.id ?? 0}`;
        const group = teams.get(key) ?? {
            sport:
                assignment.team?.sport?.name ??
                sportNames.get(sportId) ??
                t('Unspecified sport'),
            team: assignment.team?.name ?? t('Unspecified team'),
            coaches: [],
        };

        teams.set(key, group);

        return group;
    }

    for (const coach of coaches) {
        const assignments = coach.current_assignments ?? [];

        if (assignments.length === 0) {
            unassigned.push({
                sport: t('Unassigned'),
                team: '-',
                coaches: [
                    toTeamCoach(coach, '-', t('Inactive'), roleOrder(null)),
                ],
            });
        }

        for (const assignment of assignments) {
            const group = teamGroup(assignment);

            if (group.coaches.some(({ id }) => id === coach.id)) {
                continue;
            }

            const role = coachRoleLabel(assignment.role, t) || t('Coach');
            const team = assignment.team?.name ?? t('Unspecified team');

            group.coaches.push(
                toTeamCoach(coach, team, role, roleOrder(assignment.role)),
            );
        }
    }

    return [...teams.values(), ...unassigned];
}

/** One row per coach and team, sorted by sport and team; rows of a team share a `groupKey`. */
export function teamCoachRows(
    coaches: Coach[],
    sports: SportOption[],
    firstSerialNumber: number,
    t: Translate,
): TeamCoachRow[] {
    const groups = groupByTeam(coaches, sports, t).sort(
        (a, b) =>
            a.sport.localeCompare(b.sport) || a.team.localeCompare(b.team),
    );

    return groups.flatMap((group, groupIndex) =>
        group.coaches.sort(compareCoaches).map((coach) => ({
            ...coach,
            groupKey: `${groupIndex}`,
            serialNumber: firstSerialNumber + groupIndex,
            sport: group.sport,
            team: group.team,
        })),
    );
}
