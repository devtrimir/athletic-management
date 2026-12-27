import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import type { PromotionRecordBase } from './types';

export function RecordTypeBadge({
    type,
}: {
    type: PromotionRecordBase['record_type'];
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

function evidenceTypeClass(type: string): string {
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
    type: string;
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
