import { router } from '@inertiajs/react';
import { flexRender, useTable } from '@tanstack/react-table';
import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { EmptyRow } from '@/components/data-table/listing-columns';
import { ListingTable } from '@/components/data-table/listing-table';
import {
    ListingCell,
    ListingHead,
} from '@/components/data-table/table-primitives';
import { TableBody, TableHeader, TableRow } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { memberProfileUrl } from './helpers';
import type {
    LevelOption,
    MasterOption,
    MemberStatusScope,
    PaginatedMembers,
} from './types';
import { membersTableFeatures, useMemberColumns } from './use-member-columns';

export function MembersTable({
    members,
    ranks,
    levels,
    statusScope,
    hasFilters,
    rowSelection,
    onRowSelectionChange,
    onQuickView,
}: {
    members: PaginatedMembers;
    ranks: MasterOption[];
    levels: LevelOption[];
    statusScope: MemberStatusScope;
    hasFilters: boolean;
    rowSelection: RowSelectionState;
    onRowSelectionChange: OnChangeFn<RowSelectionState>;
    onQuickView: (id: number) => void;
}) {
    const { t } = useTranslation();
    const columns = useMemberColumns({
        firstRowNumber: members.from ?? 1,
        ranks,
        levels,
        statusScope,
        onQuickView,
    });
    const table = useTable({
        features: membersTableFeatures,
        data: members.data,
        columns,
        getRowId: (row) => String(row.id),
        state: { rowSelection },
        onRowSelectionChange,
    });
    const rows = table.getRowModel().rows;

    return (
        <ListingTable>
            <TableHeader className="sticky top-0 z-20">
                {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow
                        key={headerGroup.id}
                        className="hover:bg-transparent"
                    >
                        {headerGroup.headers.map((header) => (
                            <ListingHead
                                key={header.id}
                                column={header.column.id}
                            >
                                {flexRender(
                                    header.column.columnDef.header,
                                    header.getContext(),
                                )}
                            </ListingHead>
                        ))}
                    </TableRow>
                ))}
            </TableHeader>
            <TableBody>
                {rows.length === 0 && (
                    <EmptyRow>
                        {hasFilters
                            ? t('No members match your filters.')
                            : t('No members yet.')}
                    </EmptyRow>
                )}
                {rows.map((row) => (
                    <TableRow
                        key={row.id}
                        data-state={
                            row.getIsSelected() ? 'selected' : undefined
                        }
                        className="cursor-pointer"
                        onClick={() =>
                            router.visit(
                                memberProfileUrl(row.original, statusScope),
                            )
                        }
                    >
                        {row.getVisibleCells().map((cell) => (
                            <ListingCell
                                key={cell.id}
                                column={cell.column.id}
                                className={
                                    cell.column.id === 'sno'
                                        ? 'text-center font-mono text-muted-foreground tabular-nums'
                                        : undefined
                                }
                            >
                                {flexRender(
                                    cell.column.columnDef.cell,
                                    cell.getContext(),
                                )}
                            </ListingCell>
                        ))}
                    </TableRow>
                ))}
            </TableBody>
        </ListingTable>
    );
}
