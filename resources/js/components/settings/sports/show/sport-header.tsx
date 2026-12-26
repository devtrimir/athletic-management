import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import SportController from '@/actions/App/Http/Controllers/Settings/SportController';
import Heading from '@/components/heading';
import { ActiveBadge } from '@/components/settings/settings-listing';
import { CategoryBadge } from '@/components/settings/sports/category-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { SportSwitcher } from './sport-switcher';
import type { Sport, SportSwitcherItem } from './types';

export function SportHeader({
    sport,
    sports,
}: {
    sport: Sport;
    sports: SportSwitcherItem[];
}) {
    const { t } = useTranslation();

    return (
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-3">
                <Button variant="outline" size="sm" asChild>
                    <Link href={SportController.index.url()}>
                        <ArrowLeft className="mr-1.5 h-4 w-4" />
                        {t('Back to sports')}
                    </Link>
                </Button>
                <Heading
                    variant="small"
                    title={sport.name}
                    description={
                        sport.description ?? t('No description recorded.')
                    }
                />
                <div className="flex flex-wrap gap-2">
                    {sport.code && (
                        <Badge variant="outline" className="font-mono">
                            {sport.code}
                        </Badge>
                    )}
                    <CategoryBadge category={sport.category} />
                    <ActiveBadge active={sport.is_active} />
                </div>
            </div>
            <SportSwitcher sportId={sport.id} sports={sports} />
        </div>
    );
}
