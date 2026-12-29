import { Link } from '@inertiajs/react';
import { TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useIsTabShown } from '@/hooks/use-is-tab-shown';
import { useTranslation } from '@/hooks/use-translation';
import {
    MEMBER_SHOW_TABS,
    MEMBER_TAB_LABELS,
    memberTabLinks,
} from './tab-links';
import type { Member } from './types';

export function MemberTabList({
    member,
    statusScope,
}: {
    member: Member;
    statusScope: string | null;
}) {
    const { t } = useTranslation();
    const isTabShown = useIsTabShown('members');
    const links = memberTabLinks(member, statusScope);

    return (
        <TabsList>
            {MEMBER_SHOW_TABS.filter(isTabShown).map((tab) => (
                <TabsTrigger key={tab} value={tab} asChild>
                    <Link href={links[tab]} prefetch>
                        {t(MEMBER_TAB_LABELS[tab])}
                    </Link>
                </TabsTrigger>
            ))}
        </TabsList>
    );
}
