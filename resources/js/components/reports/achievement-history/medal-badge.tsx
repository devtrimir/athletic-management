import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';

const MEDAL_VARIANTS: Record<string, 'default' | 'secondary' | undefined> = {
    GOLD: 'default',
    SILVER: 'secondary',
};

export function MedalBadge({ medal }: { medal: string }) {
    const { t } = useTranslation();

    return (
        <Badge variant={MEDAL_VARIANTS[medal] ?? 'outline'}>{t(medal)}</Badge>
    );
}
