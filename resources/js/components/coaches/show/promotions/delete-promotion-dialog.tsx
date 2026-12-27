import { router } from '@inertiajs/react';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { destroy } from '@/actions/App/Http/Controllers/CoachPromotionController';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useTranslation } from '@/hooks/use-translation';

export function DeletePromotionDialog({
    coachId,
    promotionId,
    onClose,
}: {
    coachId: number;
    /** The record to delete; the dialog is closed while this is null. */
    promotionId: number | null;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const [isDeleting, setIsDeleting] = useState(false);

    function deletePromotion(): void {
        if (promotionId === null) {
            return;
        }

        setIsDeleting(true);
        router.delete(destroy.url({ coach: coachId, promotion: promotionId }), {
            onSuccess: onClose,
            onFinish: () => setIsDeleting(false),
        });
    }

    return (
        <AlertDialog
            open={promotionId !== null}
            onOpenChange={(isOpen) => !isOpen && onClose()}
        >
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>{t('Delete record?')}</AlertDialogTitle>
                    <AlertDialogDescription>
                        {t(
                            'This promotion or cash reward record and its attached evidence will be permanently deleted. This action cannot be undone.',
                        )}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={isDeleting}>
                        {t('Cancel')}
                    </AlertDialogCancel>
                    <AlertDialogAction
                        onClick={deletePromotion}
                        disabled={isDeleting}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                        {isDeleting && (
                            <Loader2 className="mr-1.5 size-4 animate-spin" />
                        )}
                        {t('Delete')}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
