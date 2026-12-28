import { Link } from '@inertiajs/react';
import { TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useIsTabShown } from '@/hooks/use-is-tab-shown';
import { useTranslation } from '@/hooks/use-translation';
import { COACH_SHOW_TABS, COACH_TAB_LABELS, coachTabUrl } from './tab-links';

export function CoachTabList({ coachId }: { coachId: number }) {
    const { t } = useTranslation();
    const isTabShown = useIsTabShown('coaches');

    return (
        <TabsList>
            {COACH_SHOW_TABS.filter(isTabShown).map((tab) => (
                <TabsTrigger key={tab} value={tab} asChild>
                    <Link
                        href={coachTabUrl(coachId, tab)}
                        prefetch={tab === 'special-achievements'}
                    >
                        {t(COACH_TAB_LABELS[tab])}
                    </Link>
                </TabsTrigger>
            ))}
        </TabsList>
    );
}
