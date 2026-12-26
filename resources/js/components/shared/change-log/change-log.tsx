import { useState } from 'react';
import { LoadError } from '@/components/shared/load-error';
import { useTranslation } from '@/hooks/use-translation';
import { CompactView } from './compact-view';
import { EntryCounts } from './entry-counts';
import { FilterControls } from './filter-controls';
import { NO_FILTERS, choicesOf, filterEntries, periodFilters } from './filters';
import type { ChangeLogFilters } from './filters';
import { TableView } from './table-view';
import { TimelineView } from './timeline-view';
import type { AuditEntry } from './types';
import { useRemoteEntries } from './use-remote-entries';
import { useViewMode } from './use-view-mode';
import { ViewToggle } from './view-toggle';

const VIEWS = {
    timeline: TimelineView,
    table: TableView,
    compact: CompactView,
};

type ChangeLogProps = {
    /** Entries sent with the page; undefined while they load. Not used with an `endpoint`. */
    entries: AuditEntry[] | undefined;
    /** Subject of the page itself, such as "Member"; entries about it get no subject badge. */
    primaryEntity: string;
    /** localStorage key under which the chosen view is remembered. */
    storageKey: string;
    /** Address that returns the entries page by page, already filtered. */
    endpoint?: string;
};

/** History of a record: who changed what and when. Starts with the last month. */
export function ChangeLog({
    entries: pageEntries,
    primaryEntity,
    storageKey,
    endpoint,
}: ChangeLogProps) {
    const { t } = useTranslation();
    const { view, changeView } = useViewMode(storageKey);
    const [filters, setFilters] = useState<ChangeLogFilters>(() => ({
        ...NO_FILTERS,
        ...periodFilters('month'),
    }));
    const remote = useRemoteEntries(endpoint, filters);

    const entries = (endpoint ? remote.entries : pageEntries) ?? [];
    const visible = filterEntries(entries, filters);
    const hasFilters = Object.values(filters).some(Boolean);
    const View = VIEWS[view];

    function renderEntries() {
        if (visible.length > 0) {
            return <View entries={visible} primaryEntity={primaryEntity} />;
        }

        if (remote.failed) {
            return <LoadError className="py-6 text-center" />;
        }

        const emptyText = hasFilters
            ? 'No changes match filters.'
            : 'No changes recorded yet.';

        return (
            <p className="py-6 text-center text-sm text-muted-foreground">
                {t(remote.loading ? 'Loading…' : emptyText)}
            </p>
        );
    }

    return (
        <>
            <div className="sticky top-0 z-10 mb-4 rounded-xl border bg-card/95 p-3 shadow-sm backdrop-blur">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                    <FilterControls
                        filters={filters}
                        onChange={(patch) =>
                            setFilters((current) => ({ ...current, ...patch }))
                        }
                        onClear={() => setFilters(NO_FILTERS)}
                        hasFilters={hasFilters}
                        choices={remote.choices ?? choicesOf(entries)}
                    />
                    <div className="ml-auto flex items-center gap-3">
                        {hasFilters && (
                            <span className="text-xs text-muted-foreground">
                                {visible.length} {t('results')}
                            </span>
                        )}
                        <ViewToggle view={view} onChange={changeView} />
                    </div>
                </div>
                <EntryCounts entries={visible} />
                {remote.hasMore && (
                    <div className="mt-3 flex items-center justify-center gap-3">
                        {remote.failed && <LoadError className="text-xs" />}
                        <button
                            type="button"
                            className="rounded-md border px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                            onClick={remote.loadMore}
                            disabled={remote.loadingMore}
                        >
                            {remote.loadingMore
                                ? t('Loading…')
                                : t('Load more')}
                        </button>
                    </div>
                )}
            </div>
            {renderEntries()}
        </>
    );
}
