import type { ReactNode } from 'react';

/** The bordered table that lists promotions and cash rewards. */
export function RecordsTableFrame({
    headings,
    children,
}: {
    headings: string[];
    children: ReactNode;
}) {
    return (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-slate-700">
            <table className="w-full border-collapse text-sm">
                <thead>
                    <tr className="border-b bg-slate-50 text-left dark:bg-slate-900">
                        {headings.map((heading, index) => (
                            <th
                                key={index}
                                className="px-2 py-2 text-xs font-semibold tracking-[0.02em] text-muted-foreground uppercase"
                            >
                                {heading}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>{children}</tbody>
            </table>
        </div>
    );
}
