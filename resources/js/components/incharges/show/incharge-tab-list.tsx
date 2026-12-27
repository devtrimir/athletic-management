import { Link } from '@inertiajs/react';
import { TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/use-translation';
import { INCHARGE_SHOW_TABS } from './tab-links';

export function InchargeTabList({ inchargeId }: { inchargeId: number }) {
    const { t } = useTranslation();

    return (
        <TabsList>
            {INCHARGE_SHOW_TABS.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value} asChild>
                    <Link href={tab.route.url(inchargeId)} prefetch>
                        {t(tab.label)}
                    </Link>
                </TabsTrigger>
            ))}
        </TabsList>
    );
}
