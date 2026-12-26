import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import { translateValue } from '@/lib/external-coaching';

/** Active venues stand out from the others. */
export function VenueStatusBadge({ status }: { status: string }) {
    const { t } = useTranslation();

    return (
        <Badge
            variant={status === 'active' ? 'default' : 'secondary'}
            className="px-1.5 py-0 text-[10px]"
        >
            {translateValue(status, t)}
        </Badge>
    );
}
