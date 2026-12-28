import { useState } from 'react';
import { ConfirmationDialog } from '@/components/confirmation-dialog';
import { useTranslation } from '@/hooks/use-translation';
import { toast } from '@/lib/toast';
import type { MediaFile } from './types';

export function DeletePhotoDialog({
    file,
    onDelete,
    onClose,
}: {
    file: MediaFile;
    /** Resolves to false when the photo could not be deleted. */
    onDelete: (fileId: number) => Promise<boolean>;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const [processing, setProcessing] = useState(false);

    async function handleConfirm(): Promise<void> {
        setProcessing(true);

        const deleted = await onDelete(file.id).catch(() => false);

        if (!deleted) {
            toast.error(t('The photo could not be deleted.'));
        }

        onClose();
    }

    return (
        <ConfirmationDialog
            open
            onOpenChange={onClose}
            variant="destructive"
            title={t('Delete this photo?')}
            description={`${file.original_name} — ${t('This cannot be undone.')}`}
            onConfirm={handleConfirm}
            processing={processing}
        />
    );
}
