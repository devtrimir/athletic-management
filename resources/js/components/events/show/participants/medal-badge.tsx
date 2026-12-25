import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';

const MEDAL_CLASSES: Record<string, string> = {
    GOLD: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    SILVER: 'bg-gray-100 text-gray-700 border-gray-200',
    BRONZE: 'bg-orange-100 text-orange-700 border-orange-200',
    MERIT: 'bg-blue-100 text-blue-700 border-blue-200',
};

export function MedalBadge({ medal }: { medal: string | null | undefined }) {
    const { t } = useTranslation();

    if (!medal) {
        return <span className="text-xs text-muted-foreground">—</span>;
    }

    return (
        <span
            className={cn(
                'inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium',
                MEDAL_CLASSES[medal],
            )}
        >
            {t(medal)}
        </span>
    );
}
