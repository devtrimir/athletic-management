import { Link } from '@inertiajs/react';
import { TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useIsTabShown } from '@/hooks/use-is-tab-shown';
import { useTranslation } from '@/hooks/use-translation';
import { INCHARGE_SHOW_TABS } from './tab-links';

export function InchargeTabList({ inchargeId }: { inchargeId: number }) {
    const { t } = useTranslation();
    const isTabShown = useIsTabShown('incharges');
    const tabs = INCHARGE_SHOW_TABS.filter(({ value }) => isTabShown(value));

    return (
        <TabsList>
            {tabs.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value} asChild>
                    <Link href={tab.route.url(inchargeId)} prefetch>
                        {t(tab.label)}
                    </Link>
                </TabsTrigger>
            ))}
        </TabsList>
    );
}
