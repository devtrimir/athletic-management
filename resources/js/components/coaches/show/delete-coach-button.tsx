import { router } from '@inertiajs/react';
import { useState } from 'react';
import { destroy } from '@/actions/App/Http/Controllers/CoachController';
import { ConfirmationDialog } from '@/components/confirmation-dialog';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';

export function DeleteCoachButton({ coachId }: { coachId: number }) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const [processing, setProcessing] = useState(false);

    function deleteCoach() {
        setProcessing(true);
        router.delete(destroy.url(coachId), {
            onFinish: () => setProcessing(false),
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
                open={open}
                onOpenChange={setOpen}
                variant="destructive"
                title={t('Delete coach')}
                description={t(
                    'Are you sure you want to delete this coach? This action cannot be undone.',
                )}
                confirmLabel={t('Delete')}
                processing={processing}
                onConfirm={deleteCoach}
            />
        </>
    );
}
