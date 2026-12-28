import { usePage } from '@inertiajs/react';

export type ProfileModule =
    | 'members'
    | 'coaches'
    | 'incharges'
    | 'external-coaches'
    | 'teams';

/** Tells which tabs of a profile page are shown. The admin can hide tabs in Settings. */
export function useIsTabShown(module: ProfileModule): (tab: string) => boolean {
    const { hiddenProfileTabs } = usePage().props;

    return (tab) => !hiddenProfileTabs.includes(`${module}.${tab}`);
}
