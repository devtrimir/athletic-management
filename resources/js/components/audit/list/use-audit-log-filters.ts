import { router } from '@inertiajs/react';
import { index as auditLogsIndex } from '@/actions/App/Http/Controllers/AuditLogController';
import { useDebouncedSearch } from '@/hooks/use-listing-filters';
import type { AuditLogFilters } from './types';

/**
 * Not `useListingFilters`: this page reads plain query keys and has to reset
 * the infinite scroll.
 */
function visit(values: Partial<AuditLogFilters>) {
    const params = Object.fromEntries(
        Object.entries(values).filter(([, value]) => value),
    );

    router.get(auditLogsIndex.url(), params, {
        replace: true,
        preserveState: true,
        reset: ['logs'],
    });
}

/** Filters of the audit log. Changing one loads the list again from the top. */
export function useAuditLogFilters(filters: AuditLogFilters) {
    const apply = (patch: Partial<AuditLogFilters>) =>
        visit({ ...filters, ...patch });
    const [search, setSearch] = useDebouncedSearch(filters.q, (q) =>
        apply({ q }),
    );

    return {
        filters,
        apply,
        clear: () => visit({}),
        search,
        setSearch,
        hasFilters: Object.values(filters).some(Boolean),
    };
}

export type AuditLogFiltersState = ReturnType<typeof useAuditLogFilters>;
