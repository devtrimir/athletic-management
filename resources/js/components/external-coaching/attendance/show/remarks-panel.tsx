import { FileText } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import { isAutoMarked } from '@/lib/external-coaching';
import { cn } from '@/lib/utils';
import { Panel } from './panel';
import type { AttendanceDetails } from './types';

const TONE_CLASSES = {
    default: 'border-border bg-muted/30 text-foreground',
    danger: 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-700/70 dark:bg-rose-900/20 dark:text-rose-100',
    info: 'border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-700/70 dark:bg-sky-900/20 dark:text-sky-100',
};

export function RemarksPanel({
    attendance,
}: {
    attendance: AttendanceDetails;
}) {
    const { t } = useTranslation();
    const flagReason = isAutoMarked(attendance)
        ? t('Coach did not submit attendance for the day')
        : attendance.flag_reason;

    return (
        <Panel
            wide
            icon={FileText}
            title={t('Remarks')}
            description={t('Coach notes, system flags, and review remarks.')}
        >
            <div className="space-y-3 p-4 text-sm">
                <Remark
                    label={t('Coach remarks')}
                    text={attendance.coach_remarks ?? '-'}
                />
                {flagReason && (
                    <Remark
                        label={t('Flag reason')}
                        text={flagReason}
                        tone="danger"
                    />
                )}
                {attendance.review_remarks && (
                    <Remark
                        label={t('Review remarks')}
                        text={attendance.review_remarks}
                        tone="info"
                    />
                )}
            </div>
        </Panel>
    );
}

function Remark({
    label,
    text,
    tone = 'default',
}: {
    label: string;
    text: string;
    tone?: keyof typeof TONE_CLASSES;
}) {
    return (
        <div className={cn('rounded-md border px-3 py-2', TONE_CLASSES[tone])}>
            <div className="text-xs font-medium opacity-75">{label}</div>
            <p className="mt-1 break-words">{text}</p>
        </div>
    );
}
