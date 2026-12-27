import { router } from '@inertiajs/react';
import RoleController from '@/actions/App/Http/Controllers/Settings/RoleController';
import { ConfirmationDialog } from '@/components/confirmation-dialog';
import { useTranslation } from '@/hooks/use-translation';

/** Asks before a role is deleted. Open while a role is given. */
export function DeleteRoleDialog({
    roleId,
    onClose,
}: {
    roleId: number | null;
    onClose: () => void;
}) {
    const { t } = useTranslation();

    return (
        <ConfirmationDialog
            open={roleId !== null}
            onOpenChange={(open) => !open && onClose()}
            variant="destructive"
            title={t('Delete role')}
            description={t(
                'Deleting a role will remove it from all users who hold it.',
            )}
            confirmLabel={t('Delete role')}
            onConfirm={() => {
                if (roleId !== null) {
                    router.delete(RoleController.destroy.url(roleId), {
                        onSuccess: onClose,
                    });
                }
            }}
        />
    );
}
