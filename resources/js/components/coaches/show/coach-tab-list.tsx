import { Link } from '@inertiajs/react';
import { TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/use-translation';
import { COACH_SHOW_TABS, coachTabUrl } from './tab-links';
import type { CoachShowTab } from './tab-links';

const TAB_LABELS: Record<CoachShowTab, string> = {
    overview: 'Overview',
    assignments: 'Teams',
    sports: 'Sports',
    certifications: 'Certifications',
    achievements: 'Achievements',
    'special-achievements': 'Special achievements',
    promotions: 'Promotions & Rewards',
    media: 'Media',
    changelog: 'Change log',
    status: 'Status history',
};

export function CoachTabList({ coachId }: { coachId: number }) {
    const { t } = useTranslation();

    return (
        <TabsList className="flex-wrap justify-start overflow-x-visible">
            {COACH_SHOW_TABS.map((tab) => (
                <TabsTrigger key={tab} value={tab} asChild>
                    <Link
                        href={coachTabUrl(coachId, tab)}
                        prefetch={tab === 'special-achievements'}
                    >
                        {t(TAB_LABELS[tab])}
                    </Link>
                </TabsTrigger>
            ))}
        </TabsList>
    );
}
