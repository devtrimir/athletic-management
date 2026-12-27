import { ActionBadge, SubjectBadge } from './entry-parts';
import type { ChangeLogViewProps } from './types';

export function CompactView({ entries, primaryEntity }: ChangeLogViewProps) {
    return (
        <ol className="divide-y rounded-xl border bg-card">
            {entries.map((entry) => (
                <li
                    key={entry.id}
                    className="flex items-center gap-3 px-4 py-2.5"
                >
                    <time className="w-36 shrink-0 text-xs text-muted-foreground">
                        {entry.displayAt}
                    </time>
                    <span className="hidden w-28 shrink-0 truncate text-xs text-muted-foreground sm:block">
                        {entry.by ?? ''}
                    </span>
                    <ActionBadge action={entry.action} />
                    {entry.subject !== primaryEntity && (
                        <SubjectBadge subject={entry.subject} />
                    )}
                    {entry.changes.length > 0 && (
                        <span className="ml-auto shrink-0 text-xs text-muted-foreground">
                            {entry.changes.length}×
                        </span>
                    )}
                </li>
            ))}
        </ol>
    );
}
