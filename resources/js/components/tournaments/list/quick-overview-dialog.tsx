import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { tournamentSports } from './types';
import type { ListedTournament } from './types';

export function QuickOverviewDialog({
    tournament,
    onClose,
}: {
    tournament: ListedTournament;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const sportNames = tournamentSports(tournament).map(({ name }) => name);
    const details: [label: string, value: string | number][] = [
        [t('Session'), tournament.session?.name ?? '—'],
        [t('Tier'), tournament.tier?.label ?? '—'],
        [t('Sport'), sportNames.join(', ') || '—'],
        [t('Venue'), tournament.venue ?? '—'],
        [t('Date from'), formatDate(tournament.date_from)],
        [t('Date to'), formatDate(tournament.date_to)],
        [t('Events'), tournament.events_count],
        [t('Participants'), tournament.participants_count],
        [t('Teams'), tournament.teams_count],
        [t('Team Medals'), tournament.team_medals_count],
        [t('Gold'), tournament.gold_medals_count],
        [t('Silver'), tournament.silver_medals_count],
        [t('Bronze'), tournament.bronze_medals_count],
        [t('Merit'), tournament.merit_medals_count],
        [t('Medals'), tournament.medals_count],
        [t('Created'), formatDate(tournament.created_at)],
    ];

    return (
        <Dialog open onOpenChange={onClose}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>{t('Quick overview')}</DialogTitle>
                    <DialogDescription>{tournament.name}</DialogDescription>
                </DialogHeader>
                <div className="grid gap-2 text-sm">
                    {details.map(([label, value]) => (
                        <div
                            key={label}
                            className="grid grid-cols-[120px_1fr] gap-2"
                        >
                            <span className="text-muted-foreground">
                                {label}
                            </span>
                            <span className="font-medium">{value}</span>
                        </div>
                    ))}
                </div>
            </DialogContent>
        </Dialog>
    );
}
