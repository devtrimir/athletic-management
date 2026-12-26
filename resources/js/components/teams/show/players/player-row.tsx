import { Info, Pencil } from 'lucide-react';
import { show } from '@/actions/App/Http/Controllers/MemberController';
import { SerialCell } from '@/components/data-table/table-primitives';
import { ProfileLink } from '@/components/shared/profile-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { TableCell, TableRow } from '@/components/ui/table';
import type { IdSelection } from '@/hooks/use-id-selection';
import { useTranslation } from '@/hooks/use-translation';
import type { RankOption } from '@/lib/ranks';
import { memberPostingLocation, memberProfileSummary } from '../member-details';
import { PlayerCoachTag } from '../player-coach-tag';
import type { TeamMemberRow } from '../types';
import { useMemberName } from '../use-member-name';
import { MemberRoleTag, MemberStatusTag } from './member-badges';

type Props = {
    row: TeamMemberRow;
    index: number;
    /** Null hides the column. */
    leftOn: string | null;
    selection: IdSelection;
    isHighlighted: boolean;
    ranks: RankOption[];
    onQuickView: (memberId: number) => void;
    onEdit: (row: TeamMemberRow) => void;
    onRemove: (row: TeamMemberRow) => void;
};

export function PlayerRow({
    row,
    index,
    leftOn,
    selection,
    isHighlighted,
    ranks,
    onQuickView,
    onEdit,
    onRemove,
}: Props) {
    const { t } = useTranslation();
    const memberName = useMemberName(ranks);
    const { member } = row;
    const isSelected = member !== null && selection.ids.has(member.id);

    return (
        <TableRow
            id={member ? `team-member-${member.id}` : undefined}
            style={{ animationDelay: `${index * 20}ms` }}
            data-state={isSelected ? 'selected' : undefined}
            className={
                isHighlighted
                    ? 'animate-in bg-emerald-50 ring-1 ring-emerald-300 transition-all duration-200 fade-in-0 ring-inset hover:-translate-y-0.5 dark:bg-emerald-950/30 dark:ring-emerald-800'
                    : 'animate-in transition-all duration-200 fade-in-0 hover:-translate-y-0.5'
            }
        >
            <TableCell>
                <Checkbox
                    checked={isSelected}
                    onCheckedChange={() =>
                        member && selection.toggle(member.id)
                    }
                    disabled={!member}
                    aria-label={member?.full_name}
                />
            </TableCell>
            <SerialCell number={index + 1} />
            <TableCell className="font-medium">
                <div className="flex items-center gap-2">
                    {member && (
                        <ProfileLink href={show.url(member.id)}>
                            {memberName(member)}
                        </ProfileLink>
                    )}
                    {row.is_player_coach && <PlayerCoachTag />}
                </div>
            </TableCell>
            <TableCell className="hidden font-mono text-sm sm:table-cell">
                {member?.pno && (
                    <ProfileLink href={show.url(member.id)}>
                        {member.pno}
                    </ProfileLink>
                )}
            </TableCell>
            <TableCell>
                <MemberRoleTag role={row.role} />
            </TableCell>
            <TableCell className="min-w-56">
                <span className="text-sm text-muted-foreground">
                    {memberProfileSummary(member)}
                </span>
            </TableCell>
            <TableCell className="hidden lg:table-cell">
                <div className="text-sm">{memberPostingLocation(member)}</div>
            </TableCell>
            <TableCell className="hidden lg:table-cell">
                {member?.mobile}
            </TableCell>
            <TableCell className="hidden xl:table-cell">
                <MemberStatusTag leftOn={row.left_on} />
            </TableCell>
            <TableCell className="hidden lg:table-cell">
                {row.session?.name}
            </TableCell>
            <TableCell className="hidden md:table-cell">
                {row.joined_on}
            </TableCell>
            {leftOn !== null && (
                <TableCell className="hidden lg:table-cell">{leftOn}</TableCell>
            )}
            <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1">
                    {member && !member.deleted_at && (
                        <Button
                            variant="ghost"
                            size="icon"
                            title={t('Quick info')}
                            onClick={() => onQuickView(member.id)}
                        >
                            <Info className="h-4 w-4" />
                        </Button>
                    )}
                    <Button
                        variant="ghost"
                        size="icon"
                        title={t('Edit membership')}
                        onClick={() => onEdit(row)}
                        disabled={!member}
                    >
                        <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onRemove(row)}
                        disabled={!member}
                    >
                        {t('Remove')}
                    </Button>
                </div>
            </TableCell>
        </TableRow>
    );
}
