import { Link, usePage } from '@inertiajs/react';
import { Eye, Info, Trash2 } from 'lucide-react';
import { ArchivedMemberActionDialog } from '@/components/members/deletion/archived-member-action-dialog';
import { DeleteMemberDialog } from '@/components/members/deletion/delete-member-dialog';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { RestoreMemberDialog } from './restore-member-dialog';
import type { Member } from './types';

export function MemberRowActions({
    member,
    profileUrl,
    onQuickView,
}: {
    member: Member;
    profileUrl: string;
    onQuickView: (id: number) => void;
}) {
    const { t } = useTranslation();
    const { permissions } = usePage().props.auth;
    const canDelete = permissions.includes('members.delete');
    const canRestore =
        canDelete ||
        permissions.includes('members.restore') ||
        permissions.includes('members.update');
    const isArchived = Boolean(member.deleted_at);
    const DeleteDialog = isArchived
        ? ArchivedMemberActionDialog
        : DeleteMemberDialog;

    return (
        // The row itself opens the profile, so clicks here must not reach it.
        <div
            className="flex items-center justify-end gap-0.5"
            onClick={(event) => event.stopPropagation()}
        >
            {!isArchived && (
                <Button
                    variant="ghost"
                    size="icon"
                    title={t('Quick info')}
                    onClick={() => onQuickView(member.id)}
                >
                    <Info className="h-4 w-4" />
                </Button>
            )}
            <Button variant="ghost" size="icon" title={t('View')} asChild>
                <Link href={profileUrl}>
                    <Eye className="h-4 w-4" />
                </Link>
            </Button>
            {isArchived && canRestore && (
                <RestoreMemberDialog member={member} />
            )}
            {canDelete && (
                <DeleteDialog
                    member={member}
                    trigger={
                        <Button
                            variant="ghost"
                            size="icon"
                            title={t(
                                isArchived ? 'Delete / Restore' : 'Delete',
                            )}
                            className="text-muted-foreground hover:text-destructive"
                        >
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    }
                />
            )}
        </div>
    );
}
