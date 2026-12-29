import { ConfirmationDialog } from '@/components/confirmation-dialog';
import { useTranslation } from '@/hooks/use-translation';
import type { InstantPhoto } from './use-instant-photo';

/** Questions before a saved photo is replaced or removed. */
export function InstantPhotoDialogs({
    dialogs,
    removeQuestion,
}: {
    dialogs: InstantPhoto['dialogs'];
    removeQuestion: string;
}) {
    const { t } = useTranslation();

    return (
        <>
            <ConfirmationDialog
                open={dialogs.isRemoveOpen}
                onOpenChange={dialogs.setIsRemoveOpen}
                variant="destructive"
                title={t('Remove photo')}
                description={removeQuestion}
                confirmLabel={t('Remove')}
                onConfirm={dialogs.remove}
            />
            <ConfirmationDialog
                open={dialogs.isReplaceOpen}
                onOpenChange={dialogs.cancelReplace}
                title={t('Update photo')}
                description={t('Do you want to replace the current photo?')}
                confirmLabel={t('Update')}
                onConfirm={dialogs.replace}
            />
        </>
    );
}
