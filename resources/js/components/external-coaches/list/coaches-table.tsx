import { ListingTable } from '@/components/data-table/listing-layout';
import {
    SelectionHeaderCheckbox,
    listingHeadCellClass,
    stickyLeftHeadCellClass,
    stickyRightHeadCellClass,
} from '@/components/data-table/table-primitives';
import { headerCheckedState } from '@/components/teams/show/use-id-selection';
import type { IdSelection } from '@/components/teams/show/use-id-selection';
import {
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import { CoachRow } from './coach-row';
import {
    ACTIONS_WIDTH,
    CHECKBOX_WIDTH,
    COLUMNS,
    COLUMN_COUNT,
    STICKY_LEFT,
} from './table-columns';
import type { PaginatedExternalCoaches } from './types';

export function CoachesTable({
    coaches,
    hasFilters,
    selection,
}: {
    coaches: PaginatedExternalCoaches;
    hasFilters: boolean;
    selection: IdSelection;
}) {
    const { t } = useTranslation();
    const rows = coaches.data;

    return (
        <ListingTable minWidth={1400}>
            <colgroup>
                <col style={{ width: CHECKBOX_WIDTH }} />
                {COLUMNS.map(({ label, width }) => (
                    <col key={label} style={{ width }} />
                ))}
                <col style={{ width: ACTIONS_WIDTH }} />
            </colgroup>
            <CoachesTableHeader
                pageIds={rows.map(({ id }) => id)}
                selection={selection}
            />
            <TableBody>
                {rows.length === 0 && (
                    <TableRow>
                        <TableCell
                            colSpan={COLUMN_COUNT}
                            className="py-12 text-center text-muted-foreground"
                        >
                            {hasFilters
                                ? t('No external coaches match your filters.')
                                : t('No external coaches found.')}
                        </TableCell>
                    </TableRow>
                )}
                {rows.map((coach, index) => (
                    <CoachRow
                        key={coach.id}
                        coach={coach}
                        serial={(coaches.from ?? 1) + index}
                        isSelected={selection.ids.has(coach.id)}
                        onToggle={() => selection.toggle(coach.id)}
                    />
                ))}
            </TableBody>
        </ListingTable>
    );
}

function CoachesTableHeader({
    pageIds,
    selection,
}: {
    pageIds: number[];
    selection: IdSelection;
}) {
    const { t } = useTranslation();
    const checkedState = headerCheckedState(pageIds, selection.ids);

    return (
        <TableHeader className="sticky top-0 z-20">
            <TableRow className="hover:bg-transparent">
                <TableHead
                    style={{ left: STICKY_LEFT.checkbox }}
                    className={cn(
                        listingHeadCellClass,
                        stickyLeftHeadCellClass,
                    )}
                >
                    <SelectionHeaderCheckbox
                        checked={checkedState === true}
                        indeterminate={checkedState === 'indeterminate'}
                        onCheckedChange={() => selection.toggleAll(pageIds)}
                        label={t('Select all external coaches on this page')}
                    />
                </TableHead>
                {COLUMNS.map(({ label, left, headClass }) => (
                    <TableHead
                        key={label}
                        style={{ left }}
                        className={cn(
                            listingHeadCellClass,
                            left !== undefined && stickyLeftHeadCellClass,
                            headClass,
                        )}
                    >
                        {t(label)}
                    </TableHead>
                ))}
                <TableHead
                    className={cn(
                        listingHeadCellClass,
                        stickyRightHeadCellClass,
                        'text-right',
                    )}
                >
                    {t('Actions')}
                </TableHead>
            </TableRow>
        </TableHeader>
    );
}
