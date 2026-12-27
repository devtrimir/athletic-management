import { Check, FileWarning } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import { importFailed } from './helpers';
import type { FinishedEvent } from './types';

function SummaryChip({
    label,
    count,
    tone,
}: {
    label: string;
    count: number;
    tone: 'success' | 'muted' | 'danger';
}) {
    const tones = {
        success:
            'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300',
        muted: 'border-border bg-muted/40 text-foreground',
        danger: 'border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300',
    };

    return (
        <div
            className={`rounded-md border px-3 py-2 text-center ${tones[tone]}`}
        >
            <div className="text-lg leading-6 font-semibold tabular-nums">
                {count}
            </div>
            <div className="text-xs text-muted-foreground">{label}</div>
        </div>
    );
}

export function ImportResult({ result }: { result: FinishedEvent }) {
    const { t } = useTranslation();
    const { counts } = result;

    if (importFailed(result)) {
        return (
            <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                <FileWarning className="mt-0.5 size-4 shrink-0" />
                <span>
                    {result.template_error ??
                        t(
                            'Import failed. Download the error report for details.',
                        )}
                </span>
            </div>
        );
    }

    return (
        <>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <SummaryChip
                    label={t('Created')}
                    count={counts.created}
                    tone="success"
                />
                <SummaryChip
                    label={t('Updated')}
                    count={counts.updated}
                    tone="success"
                />
                <SummaryChip
                    label={t('Skipped')}
                    count={counts.skipped}
                    tone="muted"
                />
                <SummaryChip
                    label={t('Failed')}
                    count={counts.failed}
                    tone="danger"
                />
            </div>

            {counts.failed > 0 ? (
                <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
                    <FileWarning className="mt-0.5 size-4 shrink-0" />
                    <span>
                        {t(
                            ':n rows need attention. Fix them in the file and re-upload.',
                        ).replace(':n', String(counts.failed))}
                    </span>
                </div>
            ) : (
                <div className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                    <Check className="size-4 shrink-0" />
                    <span>{t('All rows imported successfully.')}</span>
                </div>
            )}
        </>
    );
}
