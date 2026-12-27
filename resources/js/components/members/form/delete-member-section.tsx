import { Trash2 } from 'lucide-react';
import { DeleteMemberDialog } from '@/components/members/deletion/delete-member-dialog';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import type { EditableMember } from './types';

export function DeleteMemberSection({ member }: { member: EditableMember }) {
    const { t } = useTranslation();

    return (
        <div className="mt-8 rounded-lg border border-destructive/20 bg-destructive/5 p-6 dark:border-destructive/30 dark:bg-destructive/10">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                    <h3 className="flex items-center gap-2 text-base font-semibold text-destructive">
                        <Trash2 className="h-4 w-4" />
                        {t('Danger Zone')}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        {t(
                            'Archive this member and cleanly remove them from active squads and coaching roles.',
                        )}
                    </p>
                </div>
                <DeleteMemberDialog
                    member={member}
                    trigger={
                        <Button variant="destructive">
                            <Trash2 className="mr-2 h-4 w-4" />
                            {t('Delete Member')}
                        </Button>
                    }
                />
            </div>
        </div>
    );
}
