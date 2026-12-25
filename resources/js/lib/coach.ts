export function genderLabel(
    gender: string | null | undefined,
    t: (key: string) => string,
): string {
    switch (gender) {
        case 'M':
            return t('Male');
        case 'F':
            return t('Female');
        case 'O':
            return t('Other gender');
        default:
            return gender ?? '-';
    }
}

export function coachRoleLabel(
    role: string | null | undefined,
    t: (key: string) => string,
): string {
    if (!role) {
        return '';
    }

    const normalized = role.trim().toUpperCase();

    if (normalized === 'HEAD') {
        return t('Head Coach');
    }

    if (normalized === 'ASSISTANT') {
        return t('Assistant Coach');
    }

    return role
        .replace(/[_-]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase()
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function teamOrIndividualLabel(
    kind: 'team' | 'individual',
    t: (key: string) => string,
): string {
    return kind === 'team' ? t('Team') : t('Individual');
}

/** Achievements after and before recruitment, then the rest; empty groups are left out. */
export function achievementsByPeriod<
    Achievement extends { period: string | null },
>(achievements: Achievement[], t: (key: string) => string) {
    const post = achievements.filter((a) => a.period === 'POST_RECRUITMENT');
    const pre = achievements.filter((a) => a.period === 'PRE_RECRUITMENT');
    const other = achievements.filter(
        (a) => !post.includes(a) && !pre.includes(a),
    );

    return [
        { label: t('Post-recruitment'), achievements: post },
        { label: t('Pre-recruitment'), achievements: pre },
        { label: t('Other'), achievements: other },
    ].filter((group) => group.achievements.length > 0);
}
