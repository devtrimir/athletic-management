import { Pencil, Trash2, Users } from 'lucide-react';
import {
    SerialCell,
    SerialHead,
} from '@/components/data-table/table-primitives';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import type { CoachSport } from './types';

function ActiveInTeamBadge() {
    const { t } = useTranslation();

    return (
        <Badge
            variant="outline"
            className="border-amber-300 bg-amber-50 text-[10px] text-amber-700 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
        >
            <Users className="mr-1 h-3 w-3" />
            {t('Active in team')}
        </Badge>
    );
}

function SportRow({
    sport,
    number,
    activeInTeam,
    onEdit,
    onRemove,
}: {
    sport: CoachSport;
    number: number;
    activeInTeam: boolean;
    onEdit: () => void;
    onRemove: () => void;
}) {
    const { t } = useTranslation();

    return (
        <TableRow>
            <SerialCell number={number} />
            <TableCell className="font-medium">
                <div className="flex items-center gap-2">
                    <span>{sport.name}</span>
                    {activeInTeam && <ActiveInTeamBadge />}
                </div>
            </TableCell>
            <TableCell>{sport.is_primary ? t('Yes') : t('No')}</TableCell>
            <TableCell>{sport.level}</TableCell>
            <TableCell>{sport.sport_event}</TableCell>
            <TableCell>{formatDate(sport.effective_from, '—')}</TableCell>
            <TableCell>{formatDate(sport.effective_to, '—')}</TableCell>
            <TableCell>{sport.notes}</TableCell>
            <TableCell className="text-right">
                <div className="flex justify-end gap-1">
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={onEdit}
                    >
                        <Pencil className="mr-1.5 h-4 w-4" />
                        {t('Edit')}
                    </Button>
                    {sport.coach_sport_id !== null && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={onRemove}
                        >
                            <Trash2 className="mr-1.5 h-4 w-4" />
                            {t('Remove')}
                        </Button>
                    )}
                </div>
            </TableCell>
        </TableRow>
    );
}

export function SportsTable({
    sports,
    isActiveInTeam,
    onEdit,
    onRemove,
}: {
    sports: CoachSport[];
    isActiveInTeam: (sport: CoachSport) => boolean;
    onEdit: (sport: CoachSport) => void;
    onRemove: (sport: CoachSport) => void;
}) {
    const { t } = useTranslation();

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <SerialHead />
                    <TableHead>{t('Sport')}</TableHead>
                    <TableHead>{t('Primary')}</TableHead>
                    <TableHead>{t('Level')}</TableHead>
                    <TableHead>{t('Event / Weight')}</TableHead>
                    <TableHead>{t('From')}</TableHead>
                    <TableHead>{t('To')}</TableHead>
                    <TableHead>{t('Notes')}</TableHead>
                    <TableHead className="text-right">{t('Actions')}</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {sports.map((sport, index) => (
                    <SportRow
                        key={sport.id}
                        sport={sport}
                        number={index + 1}
                        activeInTeam={isActiveInTeam(sport)}
                        onEdit={() => onEdit(sport)}
                        onRemove={() => onRemove(sport)}
                    />
                ))}
            </TableBody>
        </Table>
    );
}
