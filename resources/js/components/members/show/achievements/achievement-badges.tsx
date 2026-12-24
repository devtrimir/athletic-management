import { Award, Medal, Minus, Trophy } from 'lucide-react';
import type { ReactElement } from 'react';
import { useTranslation } from '@/hooks/use-translation';

export function eventBadgeClass(
    kind:
        | 'session'
        | 'tier'
        | 'class'
        | 'medal'
        | 'promotion'
        | 'benefit'
        | 'team'
        | 'individual',
): string {
    const base =
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium';

    switch (kind) {
        case 'session':
            return `${base} border-slate-200 bg-slate-50 text-slate-700`;
        case 'tier':
            return `${base} border-indigo-200 bg-indigo-50 text-indigo-700`;
        case 'class':
            return `${base} border-amber-200 bg-amber-50 text-amber-800`;
        case 'medal':
            return `${base} border-emerald-200 bg-emerald-50 text-emerald-700`;
        case 'promotion':
            return `${base} border-blue-200 bg-blue-50 text-blue-700`;
        case 'benefit':
            return `${base} border-violet-200 bg-violet-50 text-violet-700`;
        case 'team':
            return `${base} border-indigo-200 bg-indigo-50 text-indigo-700`;
        case 'individual':
            return `${base} border-emerald-200 bg-emerald-50 text-emerald-700`;
    }
}

function medalBadgeContent(
    medalType: string,
    t: (key: string) => string,
): {
    icon: ReactElement;
    label: string;
    className: string;
} {
    switch (medalType) {
        case 'GOLD':
            return {
                icon: <Trophy className="h-3.5 w-3.5" />,
                label: t('Gold'),
                className:
                    'border-amber-300 bg-gradient-to-r from-amber-100 via-amber-50 to-yellow-50 text-amber-900 shadow-sm',
            };
        case 'SILVER':
            return {
                icon: <Award className="h-3.5 w-3.5" />,
                label: t('Silver'),
                className: 'border-slate-200 bg-slate-50 text-slate-700',
            };
        case 'BRONZE':
            return {
                icon: <Medal className="h-3.5 w-3.5" />,
                label: t('Bronze'),
                className: 'border-orange-200 bg-orange-50 text-orange-700',
            };
        case 'MERIT':
            return {
                icon: <Minus className="h-3.5 w-3.5" />,
                label: t('MERIT'),
                className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
            };
        default:
            return {
                icon: <Medal className="h-3.5 w-3.5" />,
                label: t(medalType),
                className: 'border-slate-200 bg-slate-50 text-slate-700',
            };
    }
}

export function MedalBadge({ medalType }: { medalType: string }) {
    const { t } = useTranslation();
    const medal = medalBadgeContent(medalType, t);

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${medal.className}`}
        >
            {medal.icon}
            {medal.label}
        </span>
    );
}
