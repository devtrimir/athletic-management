import { Link } from '@inertiajs/react';
import { Pencil } from 'lucide-react';
import { edit as editAssignment } from '@/actions/App/Http/Controllers/ExternalCoachingAssignmentController';
import { MemberAvatar } from '@/components/members/member-table-cells';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import { AssignmentDetails } from './assignment-details';
import { AssignmentStatusBadge } from './assignment-status-badge';
import type { ListedAssignment } from './types';

/** Assignment details in a dialog, with an Edit shortcut (when permitted). */
export function AssignmentQuickView({
    assignment,
    canEdit,
    onClose,
}: {
    assignment: ListedAssignment | null;
    canEdit: boolean;
    onClose: () => void;
}) {
    const { t } = useTranslation();

    return (
        <Dialog
            open={assignment !== null}
            onOpenChange={(open) => !open && onClose()}
        >
            <DialogContent
                className="sm:max-w-2xl"
                aria-describedby={undefined}
            >
                {assignment && (
                    <>
                        <DialogHeader>
                            <MemberTitle assignment={assignment} />
                        </DialogHeader>
                        <AssignmentDetails assignment={assignment} />
                        <DialogFooter className="gap-2 sm:gap-0">
                            <Button variant="outline" onClick={onClose}>
                                {t('Close')}
                            </Button>
                            {canEdit && (
                                <Button asChild>
                                    <Link
                                        href={editAssignment.url(assignment.id)}
                                    >
                                        <Pencil className="size-4" />
                                        {t('Edit')}
                                    </Link>
                                </Button>
                            )}
                        </DialogFooter>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}

function MemberTitle({
    assignment: { member, status },
}: {
    assignment: ListedAssignment;
}) {
    const { t } = useTranslation();

    return (
        <DialogTitle className="flex items-center gap-3 pr-6">
            <MemberAvatar
                photoPath={member?.photo_path}
                name={member?.full_name ?? ''}
            />
            <span className="min-w-0">
                <span className="block truncate">
                    {member?.full_name ?? t('Unknown member')}
                </span>
                <span className="block text-xs font-normal text-muted-foreground">
                    {member?.pno ?? t('No PNO')}
                </span>
            </span>
            <AssignmentStatusBadge
                status={status}
                className="ml-auto shrink-0"
            />
        </DialogTitle>
    );
}
