import { router, usePage } from '@inertiajs/react';
import { PointsUpdatesListener } from '@/components/points/points-updates-listener';
import type { TournamentScoringFinished } from '@/components/points/points-updates-listener';
import { useTranslation } from '@/hooks/use-translation';
import { toast } from '@/lib/toast';

/** Reloads the page when the points of this tournament have been counted again. */
export function TournamentPointsListener({
    tournamentId,
}: {
    tournamentId: number;
}) {
    const { t } = useTranslation();
    const organizationId = usePage().props.auth.user?.organization_id;

    function handleFinished(event: TournamentScoringFinished): void {
        if (event.tournament_id !== tournamentId) {
            return;
        }

        router.reload();
        toast.success(
            t('Points updated for :name.').replace(':name', event.name),
        );
    }

    if (!organizationId) {
        return null;
    }

    return (
        <PointsUpdatesListener
            organizationId={organizationId}
            onFinished={handleFinished}
        />
    );
}
