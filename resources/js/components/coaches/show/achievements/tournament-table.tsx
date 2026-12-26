import {
    TableBody,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import type { ExpandedRows } from '@/hooks/use-expanded-rows';
import { useTranslation } from '@/hooks/use-translation';
import type { RankOption } from '@/lib/ranks';
import { CompactTable } from './table-parts';
import type { TournamentGroup } from './tournament-groups';
import { TournamentRow } from './tournament-row';

const COLUMNS = [
    { label: 'S.No.' },
    { label: 'Tournament' },
    { label: 'Tier' },
    { label: 'Session' },
    { label: 'Team' },
    { label: 'Events', className: 'text-right' },
    { label: 'Players', className: 'text-right' },
    { label: 'Highest medal' },
    { label: 'Prize given' },
    { label: 'Prize type' },
    { label: 'Prize money', className: 'text-right' },
    { label: 'Prize date' },
    { label: 'Promoted' },
    { label: 'New rank' },
    { label: 'Promotion date' },
];

/** Tournaments open to show their events, and events open to show their players. */
export function TournamentTable({
    tournaments,
    ranks,
    expandedRows,
}: {
    tournaments: TournamentGroup[];
    ranks: RankOption[];
    expandedRows: ExpandedRows;
}) {
    const { t } = useTranslation();

    return (
        <div className="overflow-x-auto rounded-xl border">
            <CompactTable>
                <TableHeader>
                    <TableRow>
                        {COLUMNS.map(({ label, className }) => (
                            <TableHead key={label} className={className}>
                                {t(label)}
                            </TableHead>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {tournaments.map((group, index) => (
                        <TournamentRow
                            key={group.id}
                            group={group}
                            number={index + 1}
                            columnCount={COLUMNS.length}
                            ranks={ranks}
                            expandedRows={expandedRows}
                        />
                    ))}
                </TableBody>
            </CompactTable>
        </div>
    );
}
