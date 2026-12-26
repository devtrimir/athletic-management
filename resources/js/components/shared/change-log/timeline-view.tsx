import { ActionBadge, FieldChange, SubjectBadge } from './entry-parts';
import type { AuditEntry, ChangeLogViewProps } from './types';

function groupByDate(entries: AuditEntry[]): [string, AuditEntry[]][] {
    const groups = new Map<string, AuditEntry[]>();

    for (const entry of entries) {
        const group = groups.get(entry.displayDate) ?? [];
        group.push(entry);
        groups.set(entry.displayDate, group);
    }

    return [...groups];
}

function TimelineEntry({
    entry,
    primaryEntity,
}: {
    entry: AuditEntry;
    primaryEntity: string;
}) {
    return (
        <li className="ms-6">
            <span className="absolute -start-2 flex h-4 w-4 items-center justify-center rounded-full bg-muted ring-2 ring-background" />
            <div className="mb-1 flex items-center gap-2">
                <time className="text-xs text-muted-foreground">
                    {entry.displayAt}
                </time>
                {entry.by && (
                    <span className="text-xs text-muted-foreground">
                        — {entry.by}
                    </span>
                )}
                <ActionBadge action={entry.action} />
                {entry.subject !== primaryEntity && (
                    <SubjectBadge subject={entry.subject} />
                )}
            </div>
            {entry.changes.length > 0 && (
                <ul className="mt-1 space-y-1">
                    {entry.changes.map((change, index) => (
                        <li key={index} className="text-sm">
                            <FieldChange change={change} />
                        </li>
                    ))}
                </ul>
            )}
        </li>
    );
}

export function TimelineView({ entries, primaryEntity }: ChangeLogViewProps) {
    return (
        <div className="space-y-6">
            {groupByDate(entries).map(([date, dayEntries]) => (
                <section key={date} className="rounded-xl border bg-card">
                    <div className="border-b px-4 py-2 text-xs font-medium text-muted-foreground">
                        {date}
                    </div>
                    <ol className="relative ml-3 space-y-6 border-l border-border py-4">
                        {dayEntries.map((entry) => (
                            <TimelineEntry
                                key={entry.id}
                                entry={entry}
                                primaryEntity={primaryEntity}
                            />
                        ))}
                    </ol>
                </section>
            ))}
        </div>
    );
}
