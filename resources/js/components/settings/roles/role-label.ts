export type RoleOption = {
    id: number;
    code: string;
    name_hi: string | null;
    name_en: string | null;
};

/** Name of a role in the chosen language, or the best other name it has. */
export function roleLabel(role: RoleOption, locale: string): string {
    return (
        (locale === 'hi' ? role.name_hi : role.name_en) ||
        role.name_hi ||
        role.name_en ||
        role.code
    );
}
