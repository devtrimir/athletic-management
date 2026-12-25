import type { ComponentProps } from 'react';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import {
    attendanceReviewLabel,
    attendanceStatusBadgeClass,
    reviewStatusBadgeClass,
} from '@/lib/external-coaching';
import { cn } from '@/lib/utils';
import { isAutoMarked } from './attendance-spans';
import type { ListedAttendance } from './types';

function SmallBadge({ className, ...props }: ComponentProps<typeof Badge>) {
    return (
        <Badge
            className={cn(
                'rounded-full px-1.5 py-0 text-[10px] font-semibold',
                className,
            )}
            {...props}
        />
    );
}

/** Tells whether the coach sent the record or the system created it. */
export function EntrySourceBadge({
    attendance,
}: {
    attendance: ListedAttendance;
}) {
    const { t } = useTranslation();

    if (isAutoMarked(attendance)) {
        return (
            <SmallBadge className="bg-emerald-100 text-emerald-900 dark:bg-emerald-900/20 dark:text-emerald-100">
                {t('Auto mark')}
            </SmallBadge>
        );
    }

    return <SmallBadge variant="outline">{t('Manual')}</SmallBadge>;
}

export function AttendanceStatusBadge({ status }: { status: string }) {
    const { t } = useTranslation();

    return (
        <SmallBadge
            variant="outline"
            className={attendanceStatusBadgeClass(status)}
        >
            {t(status)}
        </SmallBadge>
    );
}

export function GeoStatusBadge({ status }: { status: string }) {
    const { t } = useTranslation();

    return (
        <SmallBadge variant={status === 'valid' ? 'secondary' : 'destructive'}>
            {t(status)}
        </SmallBadge>
    );
}

export function ReviewStatusBadge({ status }: { status: string }) {
    const { t } = useTranslation();

    return (
        <SmallBadge
            variant="outline"
            className={reviewStatusBadgeClass(status)}
        >
            {attendanceReviewLabel(status, t)}
        </SmallBadge>
    );
}
