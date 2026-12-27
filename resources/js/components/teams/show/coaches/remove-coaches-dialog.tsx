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
import type { RemoveCoaches } from './use-remove-coaches';

const MAX_NAMES = 8;

export function RemoveCoachesDialog({
    removeCoaches,
}: {
    removeCoaches: RemoveCoaches;
}) {
    const { t } = useTranslation();
    const { open, setOpen, request, confirm } = removeCoaches;
    const { names, isBulk } = request;
    const count = String(request.coachIds.length);
    const text = isBulk
        ? {
              title: t('Remove selected (:count)').replace(':count', count),
              description: t('Remove :count selected coaches?').replace(
                  ':count',
                  count,
              ),
              confirmLabel: t('Remove selected'),
          }
        : {
              title: t('Remove coach'),
              description: t('Remove :name from the team?').replace(
                  ':name',
                  names[0] ?? '',
              ),
              confirmLabel: t('Remove coach'),
          };

    return (
        <AlertDialog open={open} onOpenChange={setOpen}>
            <AlertDialogContent className="sm:max-w-lg">
                <AlertDialogHeader>
                    <AlertDialogTitle>{text.title}</AlertDialogTitle>
                    <AlertDialogDescription>
                        {text.description}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                {names.length > 0 && (
                    <div className="rounded-md border bg-muted/40 p-3">
                        <div className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                            {t('Selected records')}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                            {names.slice(0, MAX_NAMES).map((name, index) => (
                                <NameTag key={index}>{name}</NameTag>
                            ))}
                            {names.length > MAX_NAMES && (
                                <NameTag>
                                    {t('+ :count more').replace(
                                        ':count',
                                        String(names.length - MAX_NAMES),
                                    )}
                                </NameTag>
                            )}
                        </div>
                    </div>
                )}
                <AlertDialogFooter>
                    <AlertDialogCancel>{t('Cancel')}</AlertDialogCancel>
                    <AlertDialogAction
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        onClick={confirm}
                    >
                        {text.confirmLabel}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}

function NameTag({ children }: { children: string }) {
    return (
        <span className="rounded-md bg-background px-2 py-1 text-xs font-medium shadow-xs">
            {children}
        </span>
    );
}
