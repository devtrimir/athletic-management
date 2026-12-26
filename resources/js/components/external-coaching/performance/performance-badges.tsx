import { Star } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import {
    performanceLevelBadgeClass,
    performanceScoreBadgeClass,
} from '@/lib/external-coaching';

export function ScoreBadge({ score }: { score: number }) {
    return (
        <Badge variant="outline" className={performanceScoreBadgeClass(score)}>
            <Star className="size-3.5" />
            {score}/10
        </Badge>
    );
}

export function LevelBadge({ level }: { level: string }) {
    const { t } = useTranslation();

    return (
        <Badge variant="outline" className={performanceLevelBadgeClass(level)}>
            {t(level)}
        </Badge>
    );
}
