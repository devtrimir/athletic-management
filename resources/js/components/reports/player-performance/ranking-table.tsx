import {
    ListingCell,
    SerialCell,
    SerialHead,
    listingHeadCellClass,
    listingTableClass,
} from '@/components/data-table/table-primitives';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import type { RankOption } from '@/lib/ranks';
import { cn } from '@/lib/utils';
import type {
    DrilldownRequest,
    RankingRow,
    RankingScope,
    RankingSection,
} from './types';
import { useMemberSummary } from './use-member-summary';

const PLACES = [
    { key: 'district', label: 'District' },
    { key: 'unit', label: 'Unit' },
] as const;

const METRICS: {
    metric: string;
    label: string;
    value: (row: RankingRow) => number;
}[] = [
    {
        metric: 'participations',
        label: 'Participations',
        value: (row) => row.participation_count,
    },
    {
        metric: 'achievements',
        label: 'Achievements',
        value: (row) => row.achievement_count,
    },
    { metric: 'awards', label: 'Awards', value: (row) => row.award_count },
    { metric: 'GOLD', label: 'Gold', value: (row) => row.GOLD },
    { metric: 'SILVER', label: 'Silver', value: (row) => row.SILVER },
    { metric: 'BRONZE', label: 'Bronze', value: (row) => row.BRONZE },
    { metric: 'MERIT', label: 'Merit', value: (row) => row.MERIT },
    { metric: 'points', label: 'Points', value: (row) => row.total_points },
];

const HEADINGS = ['Rank', 'Member', ...PLACES, ...METRICS].map((column) =>
    typeof column === 'string' ? column : column.label,
);

export type RankingTableActions = {
    ranks: RankOption[];
    onOpenMember: (memberId: number) => void;
    onOpenResults: (request: DrilldownRequest) => void;
};

function MemberRow({
    row,
    number,
    section,
    scope,
    ranks,
    onOpenMember,
    onOpenResults,
}: RankingTableActions & {
    row: RankingRow;
    number: number;
    section: RankingSection;
    scope: RankingScope;
}) {
    const { t } = useTranslation();
    const memberSummary = useMemberSummary(ranks);
    const { member } = row;

    return (
        <TableRow>
            <SerialCell number={number} />
            <ListingCell>{row.rank ?? '—'}</ListingCell>
            <ListingCell>
                <button
                    type="button"
                    className="text-left font-medium text-primary hover:underline"
                    onClick={() => onOpenMember(member.id)}
                >
                    {member.full_name}
                </button>
                <div className="text-xs text-muted-foreground">
                    {memberSummary(member) || '—'}
                </div>
            </ListingCell>
            {PLACES.map(({ key, label }) => (
                <ListingCell key={key}>
                    <button
                        type="button"
                        className="text-left hover:underline"
                        onClick={() =>
                            onOpenResults({
                                title: `${member[key]?.name ?? t(label)} · ${section.label}`,
                                scope: {
                                    ...scope,
                                    [key]: member[key]?.id ?? '',
                                },
                                metric: 'all',
                                memberId: member.id,
                            })
                        }
                    >
                        {member[key]?.name ?? '—'}
                    </button>
                </ListingCell>
            ))}
            {METRICS.map(({ metric, label, value }) => (
                <ListingCell key={metric}>
                    <button
                        type="button"
                        className={cn(
                            'w-full tabular-nums hover:underline',
                            metric === 'points' && 'font-semibold',
                        )}
                        onClick={() =>
                            onOpenResults({
                                title: `${member.full_name} · ${t(label)}`,
                                scope,
                                metric,
                                memberId: member.id,
                            })
                        }
                    >
                        {value(row)}
                    </button>
                </ListingCell>
            ))}
        </TableRow>
    );
}

/** The ranked members of one group or subgroup. */
export function RankingTable({
    section,
    scope,
    ...actions
}: RankingTableActions & {
    section: RankingSection;
    /** The group and subgroup this table belongs to. */
    scope: RankingScope;
}) {
    const { t } = useTranslation();

    return (
        <div className="overflow-x-auto rounded-xl border bg-card">
            <Table
                // The groups stand below each other, so their columns need the same widths.
                className={`${listingTableClass} w-full min-w-[960px] table-fixed [&_td]:text-center [&_th]:text-center`}
            >
                <colgroup>
                    <col style={{ width: 44 }} />
                    <col style={{ width: 56 }} />
                    <col style={{ width: '20%' }} />
                    <col style={{ width: '14%' }} />
                    <col style={{ width: '14%' }} />
                    {METRICS.map(({ metric }) => (
                        <col key={metric} />
                    ))}
                </colgroup>
                <TableHeader className="bg-muted/50">
                    <TableRow className="hover:bg-transparent">
                        <SerialHead />
                        {HEADINGS.map((heading) => (
                            <TableHead
                                key={heading}
                                className={listingHeadCellClass}
                            >
                                {t(heading)}
                            </TableHead>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {section.rows.length === 0 && (
                        <TableRow>
                            <TableCell
                                colSpan={HEADINGS.length + 1}
                                className="py-10 text-center text-muted-foreground"
                            >
                                {t('No records found')}
                            </TableCell>
                        </TableRow>
                    )}

                    {section.rows.map((row, index) => (
                        <MemberRow
                            key={row.member.id}
                            row={row}
                            number={section.first_number + index}
                            section={section}
                            scope={scope}
                            {...actions}
                        />
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
