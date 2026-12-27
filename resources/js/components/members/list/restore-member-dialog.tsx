import { router } from '@inertiajs/react';
import { RotateCcw } from 'lucide-react';
import { restore as restoreMember } from '@/actions/App/Http/Controllers/MemberController';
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
import type { Member } from './types';

/** Restore button of an archived row; asks before restoring. */
export function RestoreMemberDialog({ member }: { member: Member }) {
    const { t } = useTranslation();

    return (
        <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    title={t('Restore member')}
                    className="text-muted-foreground hover:text-amber-600 dark:hover:text-amber-400"
                >
                    <RotateCcw className="h-4 w-4" />
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>
                        {t('Restore :name?').replace(':name', member.full_name)}
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                        {t(
                            'This will restore the archived member back to active status. Their historical records (participations, medals, promotions) will be re-linked. This action can be reversed by archiving the member again.',
                        )}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>{t('Cancel')}</AlertDialogCancel>
                    <AlertDialogAction
                        className="bg-amber-700 text-white hover:bg-amber-800 dark:bg-amber-600 dark:hover:bg-amber-500"
                        onClick={() =>
                            router.post(
                                restoreMember.url(member.id),
                                {},
                                { preserveScroll: true },
                            )
                        }
                    >
                        <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                        {t('Yes, Restore Member')}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
