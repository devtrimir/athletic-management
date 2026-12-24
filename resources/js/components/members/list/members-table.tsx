import { router } from '@inertiajs/react';
import { flexRender, useTable } from '@tanstack/react-table';
import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { ListingTable } from '@/components/data-table/listing-layout';
import {
    LeadingColgroup,
    STICKY_LEFT,
    memberCellClass,
    memberHeadCellClass,
    memberStickyLeftBodyClass,
    memberStickyLeftHeadClass,
    memberStickyRightBodyClass,
    memberStickyRightHeadClass,
} from '@/components/members/member-table-cells';
import {
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import { memberProfileUrl } from './helpers';
import type {
    LevelOption,
    MasterOption,
    MemberStatusScope,
    PaginatedMembers,
} from './types';
import { membersTableFeatures, useMemberColumns } from './use-member-columns';

/** Left offset of the columns that stay in view when scrolling sideways. */
function stickyLeft(columnId: string): number | undefined {
    return (STICKY_LEFT as Record<string, number>)[columnId];
}

function headClass(columnId: string): string {
    return cn(
        memberHeadCellClass,
        columnId === 'sno' && 'text-center',
        columnId === 'actions' && 'text-right',
        stickyLeft(columnId) !== undefined && memberStickyLeftHeadClass,
        columnId === 'actions' && memberStickyRightHeadClass,
    );
}

function cellClass(columnId: string): string {
    return cn(
        memberCellClass,
        columnId === 'sno' &&
            'text-center font-mono text-muted-foreground tabular-nums',
        stickyLeft(columnId) !== undefined && memberStickyLeftBodyClass,
        columnId === 'actions' && memberStickyRightBodyClass,
    );
}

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
        <ListingTable minWidth={1300}>
            <colgroup>
                <LeadingColgroup />
                <col className="w-[100px]" />
                <col className="w-[90px]" />
                <col className="w-[90px]" />
                <col className="w-[180px]" />
                <col className="w-[110px]" />
                <col className="w-[110px]" />
                <col />
                <col className="w-[110px]" />
            </colgroup>
            <TableHeader className="sticky top-0 z-20">
                {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow
                        key={headerGroup.id}
                        className="hover:bg-transparent"
                    >
                        {headerGroup.headers.map((header) => (
                            <TableHead
                                key={header.id}
                                style={{ left: stickyLeft(header.column.id) }}
                                className={headClass(header.column.id)}
                            >
                                {flexRender(
                                    header.column.columnDef.header,
                                    header.getContext(),
                                )}
                            </TableHead>
                        ))}
                    </TableRow>
                ))}
            </TableHeader>
            <TableBody>
                {rows.length === 0 && (
                    <TableRow>
                        <TableCell
                            colSpan={columns.length}
                            className="py-12 text-center text-muted-foreground"
                        >
                            {hasFilters
                                ? t('No members match your filters.')
                                : t('No members yet.')}
                        </TableCell>
                    </TableRow>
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
                        {row.getAllCells().map((cell) => (
                            <TableCell
                                key={cell.id}
                                style={{ left: stickyLeft(cell.column.id) }}
                                className={cellClass(cell.column.id)}
                            >
                                {flexRender(
                                    cell.column.columnDef.cell,
                                    cell.getContext(),
                                )}
                            </TableCell>
                        ))}
                    </TableRow>
                ))}
            </TableBody>
        </ListingTable>
    );
}
