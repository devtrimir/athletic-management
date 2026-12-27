import { Link } from '@inertiajs/react';
import { ClipboardCheck, Lock } from 'lucide-react';
import { show as showAttendance } from '@/actions/App/Http/Controllers/ExternalTrainingAttendanceController';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';

/** Opens the review of a record; locked for users who may only look at the list. */
export function ReviewButton({
    attendanceId,
    canReview,
}: {
    attendanceId: number;
    canReview: boolean;
}) {
    const { t } = useTranslation();
    const className = 'h-6 gap-1 px-2 text-[11px]';

    if (!canReview) {
        return (
            <Button
                size="sm"
                variant="outline"
                disabled
                title={t('No access')}
                className={className}
            >
                <Lock className="size-3.5" />
                {t('Review')}
            </Button>
        );
    }

    return (
        <Button asChild size="sm" className={className}>
            <Link href={showAttendance.url(attendanceId)}>
                <ClipboardCheck className="size-3.5" />
                {t('Review')}
            </Link>
        </Button>
    );
}
