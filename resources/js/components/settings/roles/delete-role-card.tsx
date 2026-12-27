import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { DeleteRoleDialog } from './delete-role-dialog';

export function DeleteRoleCard({ roleId }: { roleId: number }) {
    const { t } = useTranslation();
    const [isAsking, setIsAsking] = useState(false);

    return (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-destructive/30 bg-card px-6 py-4">
            <div>
                <h2 className="text-sm font-semibold">{t('Delete role')}</h2>
                <p className="text-xs text-muted-foreground">
                    {t(
                        'Deleting a role will remove it from all users who hold it.',
                    )}
                </p>
            </div>
            <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => setIsAsking(true)}
            >
                <Trash2 />
                {t('Delete role')}
            </Button>
            <DeleteRoleDialog
                roleId={isAsking ? roleId : null}
                onClose={() => setIsAsking(false)}
            />
        </div>
    );
}
