import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { destroy as destroyTournament } from '@/actions/App/Http/Controllers/TournamentController';
import { ConfirmationDialog } from '@/components/confirmation-dialog';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';

export function DeleteTournamentButton({
    tournamentId,
}: {
    tournamentId: number;
}) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const { delete: destroy, processing } = useForm({});

    function deleteTournament(): void {
        destroy(destroyTournament.url(tournamentId), {
            onSuccess: () => setOpen(false),
        });
    }

    return (
        <>
            <Button
                variant="destructive"
                size="sm"
                onClick={() => setOpen(true)}
            >
                {t('Delete')}
            </Button>
            <ConfirmationDialog
                variant="destructive"
                open={open}
                onOpenChange={setOpen}
                title={t('Delete tournament')}
                description={t(
                    'This will permanently delete the tournament and all its events and participations. This action cannot be undone.',
                )}
                confirmLabel={t('Delete tournament')}
                onConfirm={deleteTournament}
                processing={processing}
            />
        </>
    );
}
