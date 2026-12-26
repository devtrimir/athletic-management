import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import { reviewStatusBadgeClass } from '@/lib/external-coaching';

/** Review status in the words for coaches: "Under review", not "Pending review". */
export function ReviewBadge({ status }: { status: string }) {
    const { t } = useTranslation();

    return (
        <Badge variant="outline" className={reviewStatusBadgeClass(status)}>
            {t(status)}
        </Badge>
    );
}
