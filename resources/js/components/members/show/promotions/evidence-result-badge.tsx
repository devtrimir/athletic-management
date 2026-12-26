import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';

const PODIUM_BADGES = [
    {
        medalType: 'GOLD',
        position: 1,
        emoji: '🥇',
        className:
            'border-amber-300 bg-amber-100 text-[11px] font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200',
    },
    {
        medalType: 'SILVER',
        position: 2,
        emoji: '🥈',
        className:
            'border-slate-300 bg-slate-100 text-[11px] font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200',
    },
    {
        medalType: 'BRONZE',
        position: 3,
        emoji: '🥉',
        className:
            'border-orange-300 bg-orange-100 text-[11px] font-semibold text-orange-900 dark:border-orange-800 dark:bg-orange-950/60 dark:text-orange-200',
    },
];

export function EvidenceResultBadge({
    medalType,
    position,
}: {
    medalType: string | null;
    position: number | null;
}) {
    const { t } = useTranslation();

    if (!medalType && !position) {
        return (
            <Badge
                variant="outline"
                className="text-[11px] font-normal text-muted-foreground"
            >
                {t('Participation')}
            </Badge>
        );
    }

    const podium = PODIUM_BADGES.find(
        (badge) => badge.medalType === medalType || badge.position === position,
    );

    if (podium) {
        return (
            <Badge className={`gap-1 ${podium.className}`}>
                {podium.emoji} {medalType ? t(medalType) : `#${position}`}
            </Badge>
        );
    }

    return (
        <Badge variant="secondary" className="gap-1 text-[11px] font-medium">
            {medalType ? t(medalType) : `#${position}`}
        </Badge>
    );
}
