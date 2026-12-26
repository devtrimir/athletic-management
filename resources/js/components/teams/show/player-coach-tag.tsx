import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';

export function PlayerCoachTag() {
    const { t } = useTranslation();

    return (
        <Badge
            variant="outline"
            className="border-primary/40 px-1.5 py-0 text-[10px] text-primary"
        >
            {t('Player-Coach')}
        </Badge>
    );
}
