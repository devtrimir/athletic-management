import { index as membersIndex } from '@/actions/App/Http/Controllers/MemberController';

/** Which member list the user came from, as named in the page URL. */
export function memberStatusScope(
    pageUrl: string,
    isArchived: boolean,
): string | null {
    const query = pageUrl.split('?')[1]?.split('#')[0] ?? '';
    const params = new URLSearchParams(query);

    return (
        params.get('status_scope') ||
        params.get('filter[status_scope]') ||
        params.get('from') ||
        (isArchived ? 'archived' : null)
    );
}

/** Link back to the list the user came from: archived, inactive or active members. */
export function membersBackLink(
    scope: string | null,
    isArchived: boolean,
    t: (key: string) => string,
): { title: string; href: string } {
    if (isArchived || scope === 'archived') {
        return {
            title: t('Archived members'),
            href: membersIndex.url({
                query: { 'filter[status_scope]': 'archived' },
            }),
        };
    }

    if (scope === 'inactive') {
        return {
            title: t('Members'),
            href: membersIndex.url({
                query: { 'filter[status_scope]': 'inactive' },
            }),
        };
    }

    return { title: t('Members'), href: membersIndex.url() };
}
