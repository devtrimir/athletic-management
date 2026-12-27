import type { ComponentProps } from 'react';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import {
    attendanceReviewLabel,
    attendanceStatusBadgeClass,
    isAutoMarked,
    reviewStatusBadgeClass,
} from '@/lib/external-coaching';
import { cn } from '@/lib/utils';

type StatusBadgeProps = {
    status: string;
    /** For the rows of a list. */
    small?: boolean;
};

function RecordBadge({
    small = false,
    className,
    ...props
}: ComponentProps<typeof Badge> & { small?: boolean }) {
    return (
        <Badge
            className={cn(
                small && 'rounded-full px-1.5 py-0 text-[10px] font-semibold',
                className,
            )}
            {...props}
        />
    );
}

/** Tells whether the coach sent the record or the system created it. */
export function EntrySourceBadge({
    attendance,
    small,
}: {
    attendance: { flag_reason: string | null };
    small?: boolean;
}) {
    const { t } = useTranslation();

    if (isAutoMarked(attendance)) {
        return (
            <RecordBadge
                small={small}
                className="bg-emerald-100 text-emerald-900 dark:bg-emerald-900/20 dark:text-emerald-100"
            >
                {t('Auto mark')}
            </RecordBadge>
        );
    }

    return (
        <RecordBadge small={small} variant="outline">
            {t('Manual')}
        </RecordBadge>
    );
}

export function AttendanceStatusBadge({
    status,
    small,
    prefix,
}: StatusBadgeProps & { prefix?: string }) {
    const { t } = useTranslation();

    return (
        <RecordBadge
            small={small}
            variant="outline"
            className={attendanceStatusBadgeClass(status)}
        >
            {prefix ? `${prefix} ${t(status)}` : t(status)}
        </RecordBadge>
    );
}

export function GeoStatusBadge({ status, small }: StatusBadgeProps) {
    const { t } = useTranslation();

    return (
        <RecordBadge
            small={small}
            variant={status === 'valid' ? 'secondary' : 'destructive'}
        >
            {t(status)}
        </RecordBadge>
    );
}

export function ReviewStatusBadge({ status, small }: StatusBadgeProps) {
    const { t } = useTranslation();

    return (
        <RecordBadge
            small={small}
            variant="outline"
            className={reviewStatusBadgeClass(status)}
        >
            {attendanceReviewLabel(status, t)}
        </RecordBadge>
    );
}
