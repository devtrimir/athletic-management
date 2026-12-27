import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';

const GREEN =
    'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-700/70 dark:bg-emerald-900/20 dark:text-emerald-200';
const AMBER =
    'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700/70 dark:bg-amber-900/20 dark:text-amber-200';
const ORANGE =
    'border-orange-300 bg-orange-50 text-orange-900 dark:border-orange-700/70 dark:bg-orange-900/20 dark:text-orange-200';
const RED =
    'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-700/70 dark:bg-rose-900/20 dark:text-rose-200';
const BLUE =
    'border-blue-300 bg-blue-50 text-blue-900 dark:border-blue-700/70 dark:bg-blue-900/20 dark:text-blue-200';
const GREY = 'border-muted bg-muted text-muted-foreground';

const LOCATION_CHECKS: Record<string, { label: string; className: string }> = {
    valid: { label: 'Location verified', className: GREEN },
    outside_radius: { label: 'Outside venue radius', className: AMBER },
    outside_training_time: { label: 'Outside training time', className: AMBER },
    low_accuracy: { label: 'Low GPS accuracy', className: ORANGE },
    location_missing: { label: 'Location missing', className: RED },
    location_permission_denied: { label: 'Location denied', className: RED },
    manual_review_required: {
        label: 'Manual review required',
        className: BLUE,
    },
};

/** Result of the location check in the words for coaches; reviewers see `GeoStatusBadge`. */
export function LocationCheckBadge({ status }: { status: string }) {
    const { t } = useTranslation();
    const { label, className } = LOCATION_CHECKS[status] ?? {
        label: status,
        className: GREY,
    };

    return (
        <Badge variant="outline" className={className}>
            {t(label)}
        </Badge>
    );
}
