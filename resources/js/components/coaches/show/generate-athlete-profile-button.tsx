import { router } from '@inertiajs/react';
import { UserRound } from 'lucide-react';
import { useState } from 'react';
import { generateAthleteProfile } from '@/actions/App/Http/Controllers/CoachController';
import { ConfirmationDialog } from '@/components/confirmation-dialog';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';

/** Creates the linked athlete profile of a coach who has none, after a confirmation. */
export function GenerateAthleteProfileButton({ coachId }: { coachId: number }) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const [processing, setProcessing] = useState(false);

    function generate() {
        setProcessing(true);
        router.post(
            generateAthleteProfile.url(coachId),
            {},
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setOpen(false);
                },
            },
        );
    }

    return (
        <>
            <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
                <UserRound className="mr-1.5 h-4 w-4" />
                {t('Generate Athlete Profile')}
            </Button>
            <ConfirmationDialog
                open={open}
                onOpenChange={setOpen}
                variant="info"
                icon={
                    <UserRound className="h-5 w-5 text-sky-600 dark:text-sky-400" />
                }
                title={t('Generate Athlete Profile')}
                description={t(
                    'Generate an athlete (player) profile for this coach? This will create a linked athlete profile with matching personal details and PNO, enabling them to compete in tournaments.',
                )}
                confirmLabel={t('Generate Profile')}
                processing={processing}
                onConfirm={generate}
            />
        </>
    );
}
