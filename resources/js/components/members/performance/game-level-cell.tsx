import { usePage } from '@inertiajs/react';
import TournamentController from '@/actions/App/Http/Controllers/TournamentController';
import TextLink from '@/components/text-link';
import { useTranslation } from '@/hooks/use-translation';
import type { LedgerRow } from './types';

/** The game level of a result, or why it has no points and where to fix that. */
export function GameLevelCell({ row }: { row: LedgerRow }) {
    const { t } = useTranslation();
    const { permissions } = usePage().props.auth;
    const { tournament, scoring } = row;

    // With a level, a result without points is still waiting to be scored.
    if (tournament === null || tournament.has_game_level) {
        return scoring.game_level ?? '—';
    }

    return (
        <>
            <div className="font-medium text-amber-700 dark:text-amber-300">
                {permissions.includes('tournaments.update') ? (
                    <TextLink
                        href={TournamentController.edit(tournament.id)}
                        className="text-inherit"
                    >
                        {t('No game level set')}
                    </TextLink>
                ) : (
                    t('No game level set')
                )}
            </div>
            <div className="text-xs text-muted-foreground">
                {t('No points until it is set')}
            </div>
        </>
    );
}
