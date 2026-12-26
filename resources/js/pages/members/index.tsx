import { Head, usePage } from '@inertiajs/react';
import type { RowSelectionState } from '@tanstack/react-table';
import { useState } from 'react';
import MemberController from '@/actions/App/Http/Controllers/MemberController';
import { ColumnPicker } from '@/components/data-table/column-picker';
import { ListingLayout } from '@/components/data-table/listing-layout';
import { useColumnVisibility } from '@/components/data-table/use-column-visibility';
import { ListingPagination } from '@/components/listing-pagination';
import { MemberImportDialog } from '@/components/members/import/member-import-dialog';
import { ExportMembersDialog } from '@/components/members/list/export-members-dialog';
import { ListActions } from '@/components/members/list/list-actions';
import { memberFilterPills } from '@/components/members/list/member-filter-pills';
import { MembersTable } from '@/components/members/list/members-table';
import { StatusTabs } from '@/components/members/list/status-tabs';
import {
    DEFAULT_VISIBILITY,
    OPTIONAL_COLUMNS,
} from '@/components/members/list/table-columns';
import type { MembersIndexProps } from '@/components/members/list/types';
import { useMemberFilters } from '@/components/members/list/use-member-filters';
import { MemberQuickView } from '@/components/members/quick-view/member-quick-view';
import { useTranslation } from '@/hooks/use-translation';

export default function MembersIndex({
    members,
    filters,
    totalCount,
    statusCounts,
    perPage,
    ...lists
}: MembersIndexProps) {
    const { t } = useTranslation();
    const { locale, auth } = usePage().props;
    const memberFilters = useMemberFilters(filters, perPage);
    const { search, setSearch, statusScope, hasFilters } = memberFilters;
    const { visibility, isDefault, setColumnVisible, resetColumns } =
        useColumnVisibility('members', DEFAULT_VISIBILITY);
    const [exportOpen, setExportOpen] = useState(false);
    const [importOpen, setImportOpen] = useState(false);
    const [quickViewId, setQuickViewId] = useState<number | null>(null);
    // Kept while moving between pages, so rows of several pages can be exported.
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const selectedIds = Object.keys(rowSelection).filter(
        (id) => rowSelection[id],
    );

    return (
        <>
            <Head title={t('Members')} />

            <ListingLayout
                title={t('Members')}
                description={t('Manage athlete roster')}
                search={{
                    value: search,
                    onChange: setSearch,
                    placeholder: t('Search members…'),
                }}
                actions={
                    <>
                        <ColumnPicker
                            columns={OPTIONAL_COLUMNS}
                            visibility={visibility}
                            isDefault={isDefault}
                            onChange={setColumnVisible}
                            onReset={resetColumns}
                        />
                        <ListActions
                            selectedCount={selectedIds.length}
                            onImport={() => setImportOpen(true)}
                            onExport={() => setExportOpen(true)}
                        />
                    </>
                }
                tabs={
                    <StatusTabs
                        statusScope={statusScope}
                        statusScopeUrl={memberFilters.statusScopeUrl}
                        counts={statusCounts}
                    />
                }
                filters={memberFilterPills(memberFilters, lists, locale, t)}
                hasFilters={hasFilters}
                onClearFilters={() => {
                    setRowSelection({});
                    memberFilters.clearAll();
                }}
                resultCount={members.total}
                footer={
                    <ListingPagination
                        paginator={members}
                        itemLabel={t('members')}
                        rowsPerPage={perPage}
                        className="shrink-0 shadow-sm"
                    />
                }
            >
                <MembersTable
                    members={members}
                    ranks={lists.ranks}
                    levels={lists.levels}
                    statusScope={statusScope}
                    hasFilters={hasFilters}
                    columnVisibility={visibility}
                    rowSelection={rowSelection}
                    onRowSelectionChange={setRowSelection}
                    onQuickView={setQuickViewId}
                />
            </ListingLayout>

            <ExportMembersDialog
                selectedIds={selectedIds}
                filters={filters}
                hasFilters={hasFilters}
                filteredCount={members.total}
                totalCount={totalCount}
                open={exportOpen}
                onOpenChange={setExportOpen}
            />

            <MemberQuickView
                memberId={quickViewId}
                open={quickViewId !== null}
                onClose={() => setQuickViewId(null)}
            />

            {auth.user?.organization_id && (
                <MemberImportDialog
                    open={importOpen}
                    onOpenChange={setImportOpen}
                    organizationId={auth.user.organization_id}
                />
            )}
        </>
    );
}

MembersIndex.layout = {
    breadcrumbs: [{ title: 'Members', href: MemberController.index.url() }],
};
