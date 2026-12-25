import * as MemberController from '@/actions/App/Http/Controllers/MemberController';
import { ListingTable } from '@/components/data-table/listing-layout';
import {
    ListingCell,
    SerialCell,
    SerialHead,
    listingHeadCellClass,
} from '@/components/data-table/table-primitives';
import { MemberPhotoPreview } from '@/components/members/member-photo-preview';
import { ProfileLink } from '@/components/teams/show/profile-link';
import {
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { cellText } from './cell-text';
import { MEDALS_BY_MEMBER, RESIGNATION_LOG } from './types';
import type { ReportRow } from './types';

/** Columns that are shown in another way: as member cells or as a link. */
const REPLACED_COLUMNS: Record<string, string> = {
    [MEDALS_BY_MEMBER]: 'member',
    [RESIGNATION_LOG]: 'id',
};

const MEMBER_HEADINGS = ['Photo', 'Member', 'PNO'];

/** Table of any report: the columns are the keys of its first row. */
export function ReportTable({
    reportKey,
    rows,
}: {
    reportKey: string;
    rows: ReportRow[];
}) {
    const { t } = useTranslation();
    const columns = Object.keys(rows[0] ?? {}).filter(
        (column) =>
            column !== 'member_code' && column !== REPLACED_COLUMNS[reportKey],
    );
    const memberHeadings =
        reportKey === MEDALS_BY_MEMBER
            ? MEMBER_HEADINGS.map((heading) => t(heading))
            : [];
    const headings = [...memberHeadings, ...columns];

    return (
        <ListingTable minWidth={Math.max(600, columns.length * 140)} centered>
            <TableHeader className="sticky top-0 z-10">
                <TableRow className="hover:bg-transparent">
                    <SerialHead />
                    {headings.map((heading) => (
                        <TableHead
                            key={heading}
                            className={listingHeadCellClass}
                        >
                            {heading}
                        </TableHead>
                    ))}
                </TableRow>
            </TableHeader>
            <TableBody>
                {rows.length === 0 && (
                    <TableRow>
                        <TableCell
                            colSpan={headings.length + 1}
                            className="h-24 text-center text-sm text-muted-foreground"
                        >
                            {t('No data found')}
                        </TableCell>
                    </TableRow>
                )}
                {rows.map((row, index) => (
                    <TableRow key={index}>
                        <SerialCell number={index + 1} />
                        {reportKey === MEDALS_BY_MEMBER && (
                            <MemberCells member={row.member as MedalMember} />
                        )}
                        {columns.map((column) => (
                            <ListingCell key={column}>
                                <CellContent
                                    reportKey={reportKey}
                                    row={row}
                                    column={column}
                                />
                            </ListingCell>
                        ))}
                    </TableRow>
                ))}
            </TableBody>
        </ListingTable>
    );
}

/** The value as text. In the resignation log, PNO and name open the profile. */
function CellContent({
    reportKey,
    row,
    column,
}: {
    reportKey: string;
    row: ReportRow;
    column: string;
}) {
    const text = cellText(row[column]);
    const opensProfile =
        reportKey === RESIGNATION_LOG && ['pno', 'full_name'].includes(column);

    if (!opensProfile || !text || typeof row.id !== 'number') {
        return text;
    }

    return (
        <ProfileLink href={MemberController.show.url(row.id)}>
            {text}
        </ProfileLink>
    );
}

type MedalMember = {
    id: number;
    full_name: string;
    pno: string | null;
    photo_path: string | null;
};

function MemberCells({ member }: { member: MedalMember }) {
    return (
        <>
            <ListingCell>
                <div className="flex justify-center">
                    <MemberPhotoPreview
                        photoPath={member.photo_path}
                        name={member.full_name}
                    />
                </div>
            </ListingCell>
            <ListingCell className="font-medium">
                <ProfileLink href={MemberController.show.url(member.id)}>
                    {member.full_name}
                </ProfileLink>
            </ListingCell>
            <ListingCell>{member.pno ?? '-'}</ListingCell>
        </>
    );
}
