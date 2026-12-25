import { router } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import type { ComponentProps } from 'react';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { hasServerErrors } from './use-achievement-dialog';

type DeleteConfirmation = { title: string; description: string };

function TrashButton(props: ComponentProps<typeof Button>) {
    const { t } = useTranslation();

    return (
        <Button
            size="icon"
            variant="ghost"
            className="size-8 text-destructive hover:text-destructive"
            {...props}
        >
            <Trash2 className="size-4" />
            <span className="sr-only">{t('Delete')}</span>
        </Button>
    );
}

/** Deletes at once, or asks first when a confirmation text is given. */
export function DeleteAchievementButton({
    url,
    confirmation,
}: {
    url: string;
    confirmation?: DeleteConfirmation;
}) {
    const { t } = useTranslation();

    function deleteAchievement(): void {
        router.delete(url, {
            preserveScroll: true,
            preserveState: hasServerErrors,
        });
    }

    if (!confirmation) {
        return <TrashButton onClick={deleteAchievement} />;
    }

    return (
        <AlertDialog>
            <AlertDialogTrigger asChild>
                <TrashButton />
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>{confirmation.title}</AlertDialogTitle>
                    <AlertDialogDescription>
                        {confirmation.description}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>{t('Cancel')}</AlertDialogCancel>
                    <AlertDialogAction
                        className="bg-destructive text-white hover:bg-destructive/90"
                        onClick={deleteAchievement}
                    >
                        {t('Delete')}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
