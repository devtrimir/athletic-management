export type RoleFilter = 'all' | 'players' | 'coaches';

export function matchesRole(
    person: { is_coach?: boolean },
    role: RoleFilter,
): boolean {
    return role === 'all' || Boolean(person.is_coach) === (role === 'coaches');
}
