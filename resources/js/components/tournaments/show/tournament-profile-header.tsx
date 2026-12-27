import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import {
    edit as editTournament,
    index as tournamentsIndex,
} from '@/actions/App/Http/Controllers/TournamentController';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { tournamentStatus } from '../tournament-status';
import { DeleteTournamentButton } from './delete-tournament-button';
import type { Tournament } from './types';
import { useTournamentListParams } from './use-event-filters';

export function TournamentProfileHeader({
    tournament,
}: {
    tournament: Tournament;
}) {
    const { t } = useTranslation();
    const listParams = useTournamentListParams();

    return (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button variant="outline" size="sm" asChild>
                    <Link href={tournamentsIndex.url({ query: listParams })}>
                        <ArrowLeft className="mr-1.5 h-4 w-4" />
                        {t('Back')}
                    </Link>
                </Button>
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                        {tournament.name}
                    </h1>
                    <Badge variant="outline">
                        {tournamentStatus(tournament, t)}
                    </Badge>
                </div>
            </div>
            <div className="flex flex-wrap gap-2 sm:justify-end">
                <Button variant="outline" size="sm" asChild>
                    <Link href={editTournament.url(tournament.id)}>
                        {t('Edit')}
                    </Link>
                </Button>
                <DeleteTournamentButton tournamentId={tournament.id} />
            </div>
        </div>
    );
}
