import { Head } from '@inertiajs/react';
import { auditLogFilterPills } from '@/components/audit/list/audit-log-filter-pills';
import { AuditLogsTable } from '@/components/audit/list/audit-logs-table';
import { AUDIT_LOGS_TABLE } from '@/components/audit/list/table-columns';
import type { AuditLogsIndexProps } from '@/components/audit/list/types';
import { useAuditLogFilters } from '@/components/audit/list/use-audit-log-filters';
import { ListingLayout } from '@/components/data-table/listing-layout';
import { useTranslation } from '@/hooks/use-translation';

export default function AuditLogsIndex({
    logs,
    filters,
    ...lists
}: AuditLogsIndexProps) {
    const { t } = useTranslation();
    const filterState = useAuditLogFilters(filters);

    return (
        <>
            <Head title={t('Audit logs')} />

            <ListingLayout
                title={t('Audit logs')}
                description={t(
                    'Who changed or accessed what, when and from where.',
                )}
                search={{
                    value: filterState.search,
                    onChange: filterState.setSearch,
                    placeholder: t('Record ID, request ID or IP'),
                }}
                columnChoice={AUDIT_LOGS_TABLE}
                filters={auditLogFilterPills(filterState, lists, t)}
                hasFilters={filterState.hasFilters}
                onClearFilters={filterState.clear}
                footer={
                    <p className="shrink-0 text-xs text-muted-foreground">
                        {t('Showing :shown of :total')
                            .replace(':shown', String(logs.data.length))
                            .replace(
                                ':total',
                                String(logs.total ?? logs.data.length),
                            )}
                    </p>
                }
            >
                <AuditLogsTable
                    logs={logs.data}
                    onShowRequest={filterState.setSearch}
                />
            </ListingLayout>
        </>
    );
}
