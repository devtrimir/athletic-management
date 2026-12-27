import { Fragment } from 'react';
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
import type { ReportColumn, ReportRow, ReportTableData } from './types';

/** Opens the athletes behind a number; the total row has no group. */
export type OpenAthletes = (
    column: ReportColumn,
    row: ReportRow | null,
) => void;

/** Table of any report. The server names the columns and their values. */
export function ReportTable({
    table: { columns, rows, totals },
    onOpenAthletes,
}: {
    table: ReportTableData;
    onOpenAthletes: OpenAthletes;
}) {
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
                                <SectionRow>{row.section}</SectionRow>
                            )}
                        <TableRow className="group/row">
                            <SerialCell number={row.number} />
                            {columns.map((column) => (
                                <ListingCell
                                    key={column.key}
                                    column={column.key}
                                >
                                    <CellContent
                                        column={column}
                                        row={row}
                                        onOpenAthletes={onOpenAthletes}
                                    />
                                </ListingCell>
                            ))}
                        </TableRow>
                    </Fragment>
                ))}
                {totals && (
                    <TableRow className="group/row font-semibold">
                        <ListingCell column="sno" />
                        {columns.map((column) => (
                            <ListingCell key={column.key} column={column.key}>
                                {column.type === 'athletes' ? (
                                    <AthleteCount
                                        count={Number(totals[column.key])}
                                        onOpen={() =>
                                            onOpenAthletes(column, null)
                                        }
                                    />
                                ) : (
                                    totals[column.key]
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
    onOpenAthletes,
}: {
    column: ReportColumn;
    row: ReportRow;
    onOpenAthletes: OpenAthletes;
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

    if (column.type === 'athletes') {
        return (
            <AthleteCount
                count={Number(value)}
                onOpen={() => onOpenAthletes(column, row)}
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
        return (
            <ProfileLink href={MemberController.show.url(row.member_id)}>
                {value}
            </ProfileLink>
        );
    }

    return value ?? '-';
}

function AthleteCount({
    count,
    onOpen,
}: {
    count: number;
    onOpen: () => void;
}) {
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
