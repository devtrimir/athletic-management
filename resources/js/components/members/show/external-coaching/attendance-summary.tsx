import { CountCard } from '@/components/shared/count-card';
import { useTranslation } from '@/hooks/use-translation';
import { percentageLabel } from './percentage-label';
import type { AttendanceNumbers } from './types';

export function AttendanceSummary({ summary }: { summary: AttendanceNumbers }) {
    const { t } = useTranslation();

    return (
        <section className="space-y-2">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
                <CountCard
                    label={t('Attendance %')}
                    value={percentageLabel(summary.percentage)}
                />
                <CountCard label={t('Days marked')} value={summary.days} />
                <CountCard label={t('Present')} value={summary.present} />
                <CountCard label={t('Late')} value={summary.late} />
                <CountCard label={t('Absent')} value={summary.absent} />
                <CountCard label={t('Excused')} value={summary.excused} />
                <CountCard
                    label={t('Pending review')}
                    value={summary.pending}
                />
            </div>
            {summary.rejected > 0 && (
                <p className="text-xs text-muted-foreground">
                    {t('Rejected records are listed but not counted.')}
                </p>
            )}
        </section>
    );
}
