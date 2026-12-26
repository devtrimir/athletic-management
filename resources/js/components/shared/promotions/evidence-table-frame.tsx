import type { ReactNode } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';

/** Evidence list shown when a promotion or reward row is expanded. */
export function EvidenceTableFrame({
    headings,
    isEmpty,
    children,
}: {
    headings: { label: string; nowrap?: boolean }[];
    isEmpty: boolean;
    children: ReactNode;
}) {
    const { t } = useTranslation();

    return (
        <div className="rounded-md border border-slate-200 bg-slate-50/70 p-2 shadow-sm dark:border-slate-700 dark:bg-slate-900/20">
            <p className="mb-1.5 text-xs font-medium tracking-[0.02em] text-muted-foreground uppercase">
                {t('Evidence list')}
            </p>
            <div className="overflow-x-auto">
                <table className="w-full border-collapse text-xs">
                    <thead>
                        <tr className="border-b text-left">
                            {headings.map(({ label, nowrap }, index) => (
                                <th
                                    key={index}
                                    className={cn(
                                        'px-2 py-1.5 text-[11px] font-medium text-muted-foreground',
                                        nowrap && 'whitespace-nowrap',
                                    )}
                                >
                                    {label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {isEmpty ? (
                            <tr>
                                <td
                                    colSpan={headings.length}
                                    className="px-2 py-2 text-muted-foreground"
                                >
                                    {t('No evidence linked')}
                                </td>
                            </tr>
                        ) : (
                            children
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export function EvidenceRow({ children }: { children: ReactNode }) {
    return (
        <tr className="border-b last:border-0 hover:bg-slate-100/40 dark:hover:bg-slate-800/40">
            {children}
        </tr>
    );
}

export function EvidenceCell({
    nowrap = false,
    children,
}: {
    nowrap?: boolean;
    children: ReactNode;
}) {
    return (
        <td
            className={cn(
                'border-r border-slate-100 px-2 py-1.5 dark:border-slate-700',
                nowrap && 'whitespace-nowrap',
            )}
        >
            {children}
        </td>
    );
}
