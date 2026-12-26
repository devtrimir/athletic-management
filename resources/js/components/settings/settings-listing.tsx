import { Form, Link } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { ListingLayout } from '@/components/data-table/listing-layout';
import { ListingTable } from '@/components/data-table/listing-table';
import {
    ListingCell,
    SerialCell,
    SerialHead,
    listingHeadCellClass,
} from '@/components/data-table/table-primitives';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    TableBody,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';

const DELETE_BUTTON_CLASS =
    'size-7 text-destructive hover:bg-destructive/10 hover:text-destructive';

type SettingsListingProps<Row> = Omit<
    ComponentProps<typeof ListingLayout>,
    'className' | 'children'
> & {
    /** Data columns; "S.No." and "Actions" are added around them. */
    columns: { label: string; width?: string }[];
    emptyText: string;
    rows: Row[];
    /** The cells of one row, ending with `SettingsRowActions`. */
    renderCells: (row: Row) => ReactNode;
};

/** The shared listing page, sized to fit beside the Settings menu. */
export function SettingsListing<Row extends { id: number }>({
    columns,
    emptyText,
    rows,
    renderCells,
    ...layout
}: SettingsListingProps<Row>) {
    const { t } = useTranslation();

    return (
        <ListingLayout {...layout} className="h-[calc(100svh-12rem)] min-h-96">
            <ListingTable minWidth={720}>
                <colgroup>
                    <col style={{ width: 44 }} />
                    {columns.map((column) => (
                        <col
                            key={column.label}
                            style={{ width: column.width }}
                        />
                    ))}
                    <col style={{ width: 104 }} />
                </colgroup>
                <TableHeader className="sticky top-0 z-20">
                    <TableRow className="hover:bg-transparent">
                        <SerialHead />
                        {columns.map((column) => (
                            <TableHead
                                key={column.label}
                                className={listingHeadCellClass}
                            >
                                {column.label}
                            </TableHead>
                        ))}
                        <TableHead className={listingHeadCellClass}>
                            {t('Actions')}
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {rows.length === 0 && (
                        <TableRow>
                            <ListingCell
                                colSpan={columns.length + 2}
                                className="py-12 text-center text-muted-foreground"
                            >
                                {emptyText}
                            </ListingCell>
                        </TableRow>
                    )}
                    {rows.map((row, index) => (
                        <TableRow key={row.id}>
                            <SerialCell number={index + 1} />
                            {renderCells(row)}
                        </TableRow>
                    ))}
                </TableBody>
            </ListingTable>
        </ListingLayout>
    );
}

/** The "Actions" cell: optional extra buttons, then edit and delete. */
export function SettingsRowActions({
    editUrl,
    deleteForm,
    onDelete,
    deleteBlockedReason,
    children,
}: {
    editUrl: string;
    /** Deletes at once. Leave out, with `onDelete`, to hide the button. */
    deleteForm?: { action: string; method: 'get' | 'post' };
    /** Use instead of `deleteForm` when the page asks for confirmation. */
    onDelete?: () => void;
    /** Disables delete and explains why on hover. */
    deleteBlockedReason?: string;
    children?: ReactNode;
}) {
    const { t } = useTranslation();
    const deleteLabel = deleteBlockedReason ?? t('Delete');

    return (
        <ListingCell>
            <div className="flex items-center gap-0.5">
                {children}
                <Button
                    variant="ghost"
                    size="icon"
                    className="size-7"
                    title={t('Edit')}
                    asChild
                >
                    <Link href={editUrl}>
                        <Pencil className="size-3.5" />
                    </Link>
                </Button>
                {deleteForm && (
                    <Form {...deleteForm}>
                        {({ processing }) => (
                            <Button
                                variant="ghost"
                                size="icon"
                                title={deleteLabel}
                                className={DELETE_BUTTON_CLASS}
                                disabled={processing || !!deleteBlockedReason}
                            >
                                <Trash2 className="size-3.5" />
                            </Button>
                        )}
                    </Form>
                )}
                {onDelete && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        title={deleteLabel}
                        className={DELETE_BUTTON_CLASS}
                        onClick={onDelete}
                    >
                        <Trash2 className="size-3.5" />
                    </Button>
                )}
            </div>
        </ListingCell>
    );
}

export function ActiveBadge({ active }: { active: boolean }) {
    const { t } = useTranslation();

    return (
        <Badge variant={active ? 'default' : 'secondary'}>
            {active ? t('Active') : t('Inactive')}
        </Badge>
    );
}
