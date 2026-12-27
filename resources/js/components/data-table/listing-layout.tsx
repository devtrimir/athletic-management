import { Search, X } from 'lucide-react';
import type { ReactNode } from 'react';
import Heading from '@/components/heading';
import { PriorityFilterRow } from '@/components/priority-filter-row';
import { Input } from '@/components/ui/input';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import { ColumnPicker } from './column-picker';
import { TableColumnsProvider } from './table-columns';
import type { ColumnChoice } from './table-columns';

type ListingSearchProps = {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
};

function ListingSearch({ value, onChange, placeholder }: ListingSearchProps) {
    return (
        <div className="relative w-56 shrink-0">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
                placeholder={placeholder}
                title={placeholder}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className="h-8 pl-8 text-sm"
            />
        </div>
    );
}

/** One-line bar with status tabs, filter pills and "Clear". */
function ListingFilterBar({
    tabs,
    filters,
    hasFilters,
    onClearFilters,
}: {
    tabs?: ReactNode;
    filters?: ReactNode | ReactNode[];
    hasFilters?: boolean;
    onClearFilters?: () => void;
}) {
    const { t } = useTranslation();

    return (
        <div className="flex shrink-0 flex-wrap items-center gap-2 rounded-xl border bg-card p-1">
            {tabs}
            {tabs && filters && <div className="h-6 w-px shrink-0 bg-border" />}
            {Array.isArray(filters) ? (
                <PriorityFilterRow
                    items={filters}
                    moreLabel={t('More filters')}
                    lessLabel={t('Less filters')}
                    className="min-w-36 flex-1"
                />
            ) : (
                <>
                    {filters}
                    <div className="min-w-0 flex-1" />
                </>
            )}
            {hasFilters && (
                <button
                    type="button"
                    className="h-8 shrink-0 px-2 text-xs text-muted-foreground hover:text-foreground"
                    onClick={onClearFilters}
                >
                    <X className="mr-1 inline size-3" />
                    {t('Clear filters')}
                </button>
            )}
        </div>
    );
}

/**
 * Full-height listing page: title + search + actions, a one-line filter bar,
 * a table that takes every remaining pixel, and a pinned footer.
 */
export function ListingLayout({
    title,
    description,
    search,
    columnChoice,
    actions,
    tabs,
    filters,
    hasFilters,
    onClearFilters,
    resultCount,
    banner,
    children,
    footer,
    className,
}: {
    title: string;
    description: string;
    search?: ListingSearchProps;
    /** Adds the "Columns" button, for a table built with these columns. */
    columnChoice?: ColumnChoice;
    actions?: ReactNode;
    /** Status tabs at the start of the filter bar (see `ListingTabs`). */
    tabs?: ReactNode;
    /**
     * Pass an array, most important first, to keep the bar on one line: pills
     * that do not fit move behind a "More filters" button.
     */
    filters?: ReactNode | ReactNode[];
    hasFilters?: boolean;
    onClearFilters?: () => void;
    resultCount?: number;
    /** Extra strip between filters and table (e.g. bulk-action bar). */
    banner?: ReactNode;
    children: ReactNode;
    footer?: ReactNode;
    /** Override the height when the page sits inside another layout. */
    className?: string;
}) {
    const { t } = useTranslation();

    return (
        <div
            className={cn(
                'flex h-[calc(100svh-3rem)] flex-col gap-3 overflow-hidden',
                className,
            )}
        >
            <div className="flex shrink-0 flex-col gap-3 md:flex-row md:items-start md:justify-between md:gap-4">
                <Heading
                    variant="small"
                    title={title}
                    description={description}
                />
                <div className="flex flex-wrap items-center gap-2 md:justify-end">
                    {search && <ListingSearch {...search} />}
                    {columnChoice && <ColumnPicker {...columnChoice} />}
                    {actions}
                </div>
            </div>

            {(tabs || filters) && (
                <ListingFilterBar
                    tabs={tabs}
                    filters={filters}
                    hasFilters={hasFilters}
                    onClearFilters={onClearFilters}
                />
            )}

            {hasFilters && resultCount !== undefined && (
                <p className="shrink-0 text-xs text-muted-foreground">
                    {resultCount} {t('results')}
                </p>
            )}

            {banner}

            <div className="min-h-0 flex-1 overflow-hidden">
                {columnChoice ? (
                    // The key starts anew for the table of another tab, so nothing animates.
                    <TableColumnsProvider
                        key={columnChoice.name}
                        {...columnChoice}
                    >
                        {children}
                    </TableColumnsProvider>
                ) : (
                    children
                )}
            </div>

            {footer}
        </div>
    );
}
