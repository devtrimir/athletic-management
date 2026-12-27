import { show as showMember } from '@/actions/App/Http/Controllers/MemberController';
import type { LevelOption, Member, MemberStatusScope } from './types';

export function levelLabel(
    code: string | null | undefined,
    levels: LevelOption[],
    locale: string,
): string {
    const level = levels.find((option) => option.code === code);

    if (!level) {
        return code ?? '';
    }

    return locale === 'en' ? level.label_en : level.label_hi;
}

/** Profile link that remembers which list the user came from, for the back button there. */
export function memberProfileUrl(
    member: Member,
    listScope: MemberStatusScope,
): string {
    const scope = member.deleted_at ? 'archived' : listScope;

    return showMember.url(
        member.id,
        scope === 'active' ? undefined : { query: { status_scope: scope } },
    );
}
