import { Pencil } from 'lucide-react';
import {
    SerialCell,
    SerialHead,
} from '@/components/data-table/table-primitives';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { headerCheckedState } from '@/hooks/use-id-selection';
import type { IdSelection } from '@/hooks/use-id-selection';
import { useTranslation } from '@/hooks/use-translation';
import type { RankOption } from '@/lib/ranks';
import { memberPostingLocation, memberProfileSummary } from '../member-details';
import type { TeamMemberRow } from '../types';
import { useMemberName } from '../use-member-name';
import { DeletedMemberIcon } from './member-badges';

export function RemovedPlayersTable({
    rows,
    selectableIds,
    selection,
    ranks,
    onEdit,
}: {
    rows: TeamMemberRow[];
    selectableIds: number[];
    selection: IdSelection;
    ranks: RankOption[];
    onEdit: (row: TeamMemberRow) => void;
}) {
    const { t } = useTranslation();
    const memberName = useMemberName(ranks);

    return (
        <div className="min-w-[780px]">
            <Table>
                <TableHeader>
                    <TableRow className="bg-muted">
                        <TableHead className="w-10">
                            <Checkbox
                                checked={headerCheckedState(
                                    selectableIds,
                                    selection.ids,
                                )}
                                onCheckedChange={() =>
                                    selection.toggleAll(selectableIds)
                                }
                                aria-label={t('Select all')}
                            />
                        </TableHead>
                        <SerialHead />
                        <TableHead>{t('Name')}</TableHead>
                        <TableHead className="hidden sm:table-cell">
                            {t('PNO')}
                        </TableHead>
                        <TableHead className="hidden md:table-cell">
                            {t('Role')}
                        </TableHead>
                        <TableHead className="min-w-56">
                            {t('Event / Weight / Position')}
                        </TableHead>
                        <TableHead className="hidden lg:table-cell">
                            {t('Posting')}
                        </TableHead>
                        <TableHead className="hidden lg:table-cell">
                            {t('Phone')}
                        </TableHead>
                        <TableHead>{t('Joined on')}</TableHead>
                        <TableHead className="hidden md:table-cell">
                            {t('Left on')}
                        </TableHead>
                        <TableHead className="w-12" />
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {rows.length === 0 ? (
                        <TableRow>
                            <TableCell
                                colSpan={11}
                                className="text-center text-muted-foreground"
                            >
                                {t('No removed members for this session.')}
                            </TableCell>
                        </TableRow>
                    ) : (
                        rows.map(({ member, ...row }, index) => (
                            <TableRow key={row.id}>
                                <TableCell className="w-10">
                                    <Checkbox
                                        checked={
                                            member !== null &&
                                            selection.ids.has(member.id)
                                        }
                                        onCheckedChange={() =>
                                            member &&
                                            selection.toggle(member.id)
                                        }
                                        disabled={!member || member.is_deleted}
                                        aria-label={t('Select :name').replace(
                                            ':name',
                                            member?.full_name ?? '',
                                        )}
                                    />
                                </TableCell>
                                <SerialCell number={index + 1} />
                                <TableCell className="font-medium">
                                    <div className="flex items-center gap-2">
                                        <span>
                                            {memberName(member) ||
                                                t('Unknown member')}
                                        </span>
                                        {member?.is_deleted && (
                                            <DeletedMemberIcon />
                                        )}
                                    </div>
                                </TableCell>
                                <TableCell className="hidden font-mono text-sm sm:table-cell">
                                    {member?.pno ?? '—'}
                                </TableCell>
                                <TableCell className="hidden md:table-cell">
                                    {row.role && t(row.role)}
                                </TableCell>
                                <TableCell className="min-w-56">
                                    <span className="text-sm text-muted-foreground">
                                        {memberProfileSummary(member)}
                                    </span>
                                </TableCell>
                                <TableCell className="hidden lg:table-cell">
                                    {memberPostingLocation(member)}
                                </TableCell>
                                <TableCell className="hidden lg:table-cell">
                                    {member?.mobile}
                                </TableCell>
                                <TableCell>{row.joined_on}</TableCell>
                                <TableCell className="hidden md:table-cell">
                                    {row.left_on}
                                </TableCell>
                                <TableCell>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        title={t('Edit membership')}
                                        onClick={() =>
                                            onEdit({ member, ...row })
                                        }
                                        disabled={!member}
                                    >
                                        <Pencil className="h-4 w-4" />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    );
}
