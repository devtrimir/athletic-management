import { Link } from '@inertiajs/react';
import { TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/use-translation';
import { memberTabLinks } from './tab-links';
import type { Member } from './types';

const TAB_LABELS = [
    ['overview', 'Overview'],
    ['teams', 'Teams'],
    ['events', 'Achievements'],
    ['performance', 'Performance'],
    ['external-coaching', 'External coaching'],
    ['special-achievements', 'Special achievements'],
    ['promotions', 'Promotions and Reward'],
    ['changelog', 'Change log'],
    ['media', 'Media'],
    ['status', 'Status history'],
] as const;

export function MemberTabList({
    member,
    statusScope,
}: {
    member: Member;
    statusScope: string | null;
}) {
    const { t } = useTranslation();
    const links = memberTabLinks(member, statusScope);

    return (
        <TabsList>
            {TAB_LABELS.map(([tab, label]) => (
                <TabsTrigger key={tab} value={tab} asChild>
                    <Link href={links[tab]} prefetch>
                        {t(label)}
                    </Link>
                </TabsTrigger>
            ))}
        </TabsList>
    );
}
