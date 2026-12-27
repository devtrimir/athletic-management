import { Link, router } from '@inertiajs/react';
import { Eye } from 'lucide-react';
import { show as showExternalCoach } from '@/actions/App/Http/Controllers/ExternalCoachController';
import {
    ListingCell,
    SelectionRowCheckbox,
} from '@/components/data-table/table-primitives';
import { MemberAvatar } from '@/components/members/member-table-cells';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TableRow } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { NameList } from './name-list';
import type { ListedExternalCoach } from './types';

/** A click anywhere in the row opens the coach. */
export function CoachRow({
    coach,
    serial,
    isSelected,
    onToggle,
}: {
    coach: ListedExternalCoach;
    serial: number;
    isSelected: boolean;
    onToggle: () => void;
}) {
    const { t } = useTranslation();
    const coachUrl = showExternalCoach.url(coach.id);

    return (
        <TableRow
            data-state={isSelected ? 'selected' : undefined}
            className="cursor-pointer"
            onClick={() => router.visit(coachUrl)}
        >
            <ListingCell column="select">
                <SelectionRowCheckbox
                    checked={isSelected}
                    onCheckedChange={onToggle}
                    label={`${t('Select external coach')} ${coach.name}`}
                />
            </ListingCell>
            <ListingCell
                column="sno"
                className="text-center font-mono text-muted-foreground tabular-nums"
            >
                {serial}
            </ListingCell>
            <ListingCell column="photo">
                <MemberAvatar photoPath={coach.photo_path} name={coach.name} />
            </ListingCell>
            <ListingCell column="name">
                <span className="font-medium">{coach.name}</span>
            </ListingCell>
            <ListingCell column="email">{coach.email}</ListingCell>
            <ListingCell column="phone">{coach.phone ?? '-'}</ListingCell>
            <ListingCell column="sports">
                <NameList items={coach.sports} />
            </ListingCell>
            <ListingCell column="training_venues">
                <NameList items={coach.training_venues} />
            </ListingCell>
            <ListingCell column="experience" className="tabular-nums">
                {coach.experience_years ?? '-'}
            </ListingCell>
            <ListingCell column="active_players" className="tabular-nums">
                {coach.active_coached_players_count}
            </ListingCell>
            <ListingCell column="status">
                <Badge variant="outline" className="px-1.5 py-0 text-[10px]">
                    {t(coach.status)}
                </Badge>
            </ListingCell>
            <ListingCell column="actions">
                <div className="flex items-center justify-end gap-0.5">
                    <Button
                        variant="ghost"
                        size="icon"
                        title={t('View')}
                        asChild
                        onClick={(event) => event.stopPropagation()}
                    >
                        <Link href={coachUrl}>
                            <Eye className="h-4 w-4" />
                        </Link>
                    </Button>
                </div>
            </ListingCell>
        </TableRow>
    );
}
