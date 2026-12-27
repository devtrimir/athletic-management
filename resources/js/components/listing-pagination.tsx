import { router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';

export type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

export type PaginatedListing = {
    links: PaginationLink[];
    current_page?: number;
    last_page?: number;
    total: number;
    from: number | null;
    to: number | null;
};

type ListingPaginationProps = {
    paginator: PaginatedListing;
    itemLabel?: string;
    /** Current page size; shows the "Rows" buttons when given. */
    rowsPerPage?: number;
    /** For lists fetched as JSON: handle changes instead of re-visiting. */
    onPageChange?: (page: number) => void;
    onRowsPerPageChange?: (value: number) => void;
    className?: string;
};

/** Matches the sizes accepted by `Controller::perPage()`. */
const ROWS_PER_PAGE_OPTIONS = [10, 25, 50, 100];

/** Re-visits the current page with a new size, keeping its filters and sort. */
function changeRowsPerPage(value: number): void {
    const { pathname, search } = window.location;
    const params = new URLSearchParams(search);

    params.set('per_page', String(value));
    params.delete('page');

    router.get(
        `${pathname}?${params.toString()}`,
        {},
        { preserveState: true, replace: true },
    );
}

function cleanPaginationLabel(label: string): string {
    return label
        .replace(/&laquo;|&lsaquo;/g, '‹')
        .replace(/&raquo;|&rsaquo;/g, '›')
        .replace(/&amp;/g, '&')
        .replace(/<\/?[^>]+(>|$)/g, '');
}

export function ListingPagination({
    paginator,
    itemLabel,
    rowsPerPage,
    onPageChange,
    onRowsPerPageChange = changeRowsPerPage,
    className,
}: ListingPaginationProps) {
    const { t } = useTranslation();
    const hasMultiplePages = (paginator.last_page ?? 1) > 1;
    const shown =
        paginator.from === null
            ? '0'
            : `${paginator.from}-${paginator.to ?? paginator.from}`;
    const summary = t('Showing :shown of :total :items')
        .replace(':shown', shown)
        .replace(':total', String(paginator.total))
        .replace(':items', itemLabel ?? t('records'));

    function openPage(url: string | null) {
        if (!url) {
            return;
        }

        if (onPageChange) {
            onPageChange(Number(new URL(url).searchParams.get('page') ?? 1));

            return;
        }

        router.get(url, {}, { preserveState: true });
    }

    return (
        <div
            className={cn(
                'flex flex-col gap-3 rounded-md border bg-card px-3 py-2 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between',
                className,
            )}
        >
            <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-medium">{summary}</span>

                {rowsPerPage && (
                    <div className="flex items-center gap-2 text-xs">
                        <span>{t('Rows')}</span>
                        <div className="flex items-center gap-1">
                            {ROWS_PER_PAGE_OPTIONS.map((option) => (
                                <button
                                    key={option}
                                    type="button"
                                    className={cn(
                                        'inline-flex h-7 min-w-7 items-center justify-center rounded-md border px-2 text-xs font-medium transition-colors',
                                        option === rowsPerPage
                                            ? 'border-primary bg-primary text-primary-foreground'
                                            : 'border-input bg-background hover:bg-accent hover:text-accent-foreground',
                                    )}
                                    onClick={() => onRowsPerPageChange(option)}
                                >
                                    {option}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {hasMultiplePages && (
                <nav
                    aria-label={t('Pagination')}
                    className="flex max-w-full items-center gap-1 overflow-x-auto pb-1 sm:pb-0"
                >
                    {paginator.links.map((link, index) => (
                        <Button
                            key={`${link.label}-${index}`}
                            variant={link.active ? 'default' : 'outline'}
                            size="sm"
                            className="h-8 min-w-8 shrink-0 px-2"
                            disabled={!link.url}
                            onClick={() => openPage(link.url)}
                        >
                            {cleanPaginationLabel(link.label)}
                        </Button>
                    ))}
                </nav>
            )}
        </div>
    );
}
