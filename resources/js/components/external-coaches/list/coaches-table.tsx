import {
    EmptyRow,
    ListingColumnHeads,
} from '@/components/data-table/listing-columns';
import { ListingTable } from '@/components/data-table/listing-table';
import { SelectionHeaderCheckbox } from '@/components/data-table/table-primitives';
import { TableBody, TableHeader, TableRow } from '@/components/ui/table';
import { headerCheckedState } from '@/hooks/use-id-selection';
import type { IdSelection } from '@/hooks/use-id-selection';
import { useTranslation } from '@/hooks/use-translation';
import { CoachRow } from './coach-row';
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
        <ListingTable>
            <CoachesTableHeader
                pageIds={rows.map(({ id }) => id)}
                selection={selection}
            />
            <TableBody>
                {rows.length === 0 && (
                    <EmptyRow>
                        {hasFilters
                            ? t('No external coaches match your filters.')
                            : t('No external coaches found.')}
                    </EmptyRow>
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
                <ListingColumnHeads
                    selectAll={
                        <SelectionHeaderCheckbox
                            checked={checkedState === true}
                            indeterminate={checkedState === 'indeterminate'}
                            onCheckedChange={() => selection.toggleAll(pageIds)}
                            label={t(
                                'Select all external coaches on this page',
                            )}
                        />
                    }
                />
            </TableRow>
        </TableHeader>
    );
}
