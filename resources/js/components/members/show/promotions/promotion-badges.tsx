import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import type { PromotionEvidence, PromotionRecord } from './types';

export function RecordTypeBadge({
    type,
}: {
    type: PromotionRecord['record_type'];
}) {
    const { t } = useTranslation();
    const badges = {
        promotion: {
            label: t('Promotion'),
            className:
                'border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/30 dark:text-blue-200',
        },
        reward: {
            label: t('Reward'),
            className:
                'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200',
        },
        promotion_reward: {
            label: t('Promotion + Reward'),
            className:
                'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200',
        },
    };
    const { label, className } = badges[type];

    return (
        <Badge variant="outline" className={`px-2 py-0.5 text-xs ${className}`}>
            {label}
        </Badge>
    );
}

function evidenceTypeClass(type: PromotionEvidence['type']): string {
    switch (type) {
        case 'participation':
            return 'border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-800 dark:bg-cyan-950/30 dark:text-cyan-200';
        case 'achievement':
            return 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/30 dark:text-indigo-200';
        default:
            return 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-950/30 dark:text-slate-200';
    }
}

export function EvidenceTypeBadge({
    type,
    label,
}: {
    type: PromotionEvidence['type'];
    label: string;
}) {
    return (
        <Badge
            variant="outline"
            className={`px-2 py-0.5 text-xs ${evidenceTypeClass(type)}`}
        >
            {label}
        </Badge>
    );
}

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
