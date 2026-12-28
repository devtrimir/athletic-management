import { Fragment } from 'react';
import * as CoachController from '@/actions/App/Http/Controllers/CoachController';
import * as InchargeController from '@/actions/App/Http/Controllers/InchargeController';
import * as MemberController from '@/actions/App/Http/Controllers/MemberController';
import {
    EmptyRow,
    ListingColumnHeads,
    SectionRow,
} from '@/components/data-table/listing-columns';
import { ListingTable } from '@/components/data-table/listing-table';
import {
    ListingCell,
    SerialCell,
} from '@/components/data-table/table-primitives';
import { MemberPhotoPreview } from '@/components/members/member-photo-preview';
import { MedalBadge } from '@/components/shared/medal-badge';
import { ProfileLink } from '@/components/shared/profile-link';
import { TableBody, TableHeader, TableRow } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { cellText } from './cell-text';
import type { ReportColumn, ReportRow, ReportTableData } from './types';

/** Where the profile of a person is, by role. An athlete has the default one. */
const PROFILES: Record<
    string,
    typeof CoachController | typeof InchargeController | undefined
> = { COACH: CoachController, INCHARGE: InchargeController };

type OpenActions = {
    /** Opens what a number counts; the total row has no group. */
    onOpenCount: (column: ReportColumn, row: ReportRow | null) => void;
    /** Opens the athlete on this page. The name leads to the profile when left out. */
    onOpenMember?: (memberId: number) => void;
    /** Opens the group of a heading, given one of its rows. */
    onOpenSection?: (row: ReportRow) => void;
};

/** Table of any report. The server names the columns and their values. */
export function ReportTable({
    table: { columns, rows, totals },
    onOpenSection,
    ...actions
}: OpenActions & { table: ReportTableData }) {
    const { t } = useTranslation();

    return (
        <ListingTable>
            <TableHeader className="sticky top-0 z-20">
                <TableRow className="hover:bg-transparent">
                    <ListingColumnHeads />
                </TableRow>
            </TableHeader>
            <TableBody>
                {rows.length === 0 && <EmptyRow>{t('No data found')}</EmptyRow>}
                {rows.map((row, index) => (
                    <Fragment key={row.id}>
                        {row.section !== null &&
                            row.section !== rows[index - 1]?.section && (
                                <SectionRow>
                                    {onOpenSection ? (
                                        <button
                                            type="button"
                                            className="cursor-pointer text-left hover:underline"
                                            onClick={() => onOpenSection(row)}
                                        >
                                            {row.section}
                                        </button>
                                    ) : (
                                        row.section
                                    )}
                                </SectionRow>
                            )}
                        <TableRow className="group/row">
                            <SerialCell number={row.number} />
                            {columns.map((column) =>
                                // A cell above covers this row.
                                row.spans[column.key] === 0 ? null : (
                                    <ListingCell
                                        key={column.key}
                                        column={column.key}
                                        rowSpan={row.spans[column.key]}
                                    >
                                        <CellContent
                                            column={column}
                                            row={row}
                                            {...actions}
                                        />
                                    </ListingCell>
                                ),
                            )}
                        </TableRow>
                    </Fragment>
                ))}
                {totals && (
                    <TableRow className="group/row font-semibold">
                        <ListingCell column="sno" />
                        {columns.map((column) => (
                            <ListingCell key={column.key} column={column.key}>
                                {column.type === 'athletes' ? (
                                    <CountButton
                                        count={Number(totals[column.key])}
                                        onOpen={() =>
                                            actions.onOpenCount(column, null)
                                        }
                                    />
                                ) : (
                                    cellText(column, totals)
                                )}
                            </ListingCell>
                        ))}
                    </TableRow>
                )}
            </TableBody>
        </ListingTable>
    );
}

function CellContent({
    column,
    row,
    onOpenCount,
    onOpenMember,
}: Omit<OpenActions, 'onOpenSection'> & {
    column: ReportColumn;
    row: ReportRow;
}) {
    const { t } = useTranslation();
    const value = row.cells[column.key];

    if (column.type === 'photo') {
        return (
            <MemberPhotoPreview
                photoPath={value === null ? null : String(value)}
                name={String(row.cells.member ?? '')}
            />
        );
    }

    if (column.type === 'athletes' || column.type === 'results') {
        return (
            <CountButton
                count={Number(value)}
                onOpen={() => onOpenCount(column, row)}
            />
        );
    }

    if (column.type === 'edit') {
        return <ProfileLink href={String(value)}>{t('Edit')}</ProfileLink>;
    }

    if (column.type === 'warning' && value !== null) {
        return <span className="text-destructive">{value}</span>;
    }

    if (column.type === 'medal' && row.medal !== null) {
        return <MedalBadge medal={row.medal} />;
    }

    if (column.type === 'profile' && row.member_id !== null) {
        const memberId = row.member_id;
        const profile = PROFILES[row.role ?? ''] ?? MemberController;

        if (onOpenMember) {
            return (
                <button
                    type="button"
                    className="cursor-pointer text-left font-medium text-primary hover:underline"
                    onClick={() => onOpenMember(memberId)}
                >
                    {value}
                </button>
            );
        }

        return (
            <ProfileLink href={profile.show.url(memberId)}>{value}</ProfileLink>
        );
    }

    return cellText(column, row.cells) ?? '-';
}

function CountButton({ count, onOpen }: { count: number; onOpen: () => void }) {
    if (count === 0) {
        return <span className="text-muted-foreground">0</span>;
    }

    return (
        <button
            type="button"
            className="cursor-pointer px-1 text-primary tabular-nums hover:underline"
            onClick={onOpen}
        >
            {count}
        </button>
    );
}
