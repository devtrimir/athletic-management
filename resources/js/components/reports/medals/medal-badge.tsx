import { useTranslation } from '@/hooks/use-translation';
import type { MedalType } from '@/lib/medals';
import { cn } from '@/lib/utils';

const MEDAL_CLASSES: Record<MedalType, string> = {
    GOLD: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    SILVER: 'bg-slate-100 text-slate-700 border-slate-300',
    BRONZE: 'bg-orange-100 text-orange-800 border-orange-300',
    MERIT: 'bg-blue-50 text-blue-700 border-blue-200',
};

export function MedalBadge({ type }: { type: MedalType }) {
    const { t } = useTranslation();

    return (
        <span
            className={cn(
                'inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold',
                MEDAL_CLASSES[type],
            )}
        >
            {t(type)}
        </span>
    );
}
