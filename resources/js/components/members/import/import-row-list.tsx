import { Check, Minus, X } from 'lucide-react';
import type { RefObject } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import type { ImportRow } from './types';

function ResultIcon({ row }: { row: ImportRow }) {
    const { t } = useTranslation();

    switch (row.result) {
        case 'created':
        case 'updated':
            return (
                <Check className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            );
        case 'skipped':
            return (
                <Minus
                    className="size-4 shrink-0 text-amber-600 dark:text-amber-400"
                    aria-label={t('Skipped')}
                />
            );
        case 'failed':
            return (
                <X
                    className="size-4 shrink-0 text-red-600 dark:text-red-400"
                    aria-label={row.errors.join(' · ')}
                />
            );
    }
}

function ImportRowItem({ row }: { row: ImportRow }) {
    const { t } = useTranslation();
    const failed = row.result === 'failed';

    return (
        <div
            className={
                failed
                    ? 'space-y-1 rounded-md border border-red-200 bg-red-50 px-3 py-2 dark:border-red-900/60 dark:bg-red-950/40'
                    : 'rounded px-2 py-1'
            }
        >
            <div className="flex items-center gap-2 text-sm">
                <ResultIcon row={row} />
                <span className="shrink-0 font-mono text-xs text-muted-foreground">
                    {t('Row :n').replace(':n', String(row.row))}
                </span>
                <span className="w-24 shrink-0 truncate font-mono text-xs">
                    {row.pno ?? '—'}
                </span>
                <span className="truncate">{row.name}</span>
            </div>
            {failed && row.errors.length > 0 && (
                <ul className="ml-6 list-disc space-y-0.5 text-xs text-red-700 dark:text-red-300">
                    {row.errors.map((error) => (
                        <li key={error}>{error}</li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export function ImportRowList({
    rows,
    listRef,
}: {
    rows: ImportRow[];
    listRef: RefObject<HTMLDivElement | null>;
}) {
    const { t } = useTranslation();

    return (
        <div
            ref={listRef}
            className="max-h-[55vh] min-h-16 space-y-1 overflow-y-auto rounded-md border p-2"
        >
            {rows.length === 0 ? (
                <p className="px-2 py-4 text-center text-sm text-muted-foreground">
                    {t('Reading the file…')}
                </p>
            ) : (
                rows.map((row) => <ImportRowItem key={row.row} row={row} />)
            )}
        </div>
    );
}
