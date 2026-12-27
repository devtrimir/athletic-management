import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';

const CATEGORY_CLASSES: Record<string, string> = {
    INDIVIDUAL:
        'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
    TEAM: 'bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-300',
    COMBAT: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
    WATER: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-300',
};

export function CategoryBadge({ category }: { category: string }) {
    const { t } = useTranslation();

    return (
        <Badge variant="outline" className={CATEGORY_CLASSES[category]}>
            {t(category)}
        </Badge>
    );
}
