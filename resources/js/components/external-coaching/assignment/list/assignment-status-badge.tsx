import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import { translateValue } from '@/lib/external-coaching';

export function AssignmentStatusBadge({
    status,
    className,
}: {
    status: string;
    className?: string;
}) {
    const { t } = useTranslation();

    return (
        <Badge
            variant={status === 'active' ? 'default' : 'secondary'}
            className={className}
        >
            {translateValue(status, t)}
        </Badge>
    );
}
