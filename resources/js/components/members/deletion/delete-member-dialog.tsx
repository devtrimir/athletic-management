import { router } from '@inertiajs/react';
import { AlertTriangle, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { destroy as destroyMember } from '@/actions/App/Http/Controllers/MemberController';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import { BusyLabel } from './busy-label';
import { ConfirmTextField } from './confirm-text-field';
import { ConnectedRecords } from './connected-records';
import { ImpactContent } from './impact-content';
import { PreservedRecordsCard } from './preserved-records-card';
import type { DeletionDialogProps } from './types';
import { useDeletionDialog } from './use-deletion-dialog';

/** Archives a member after showing what the deletion affects. */
export function DeleteMemberDialog(props: DeletionDialogProps) {
    const { member, trigger, onSuccess } = props;
    const { t } = useTranslation();
    const {
        isOpen,
        setIsOpen,
        handleOpenChange,
        loading,
        impact,
        fetchError,
        typedConfirm,
        setTypedConfirm,
        confirmMatches,
        expectedConfirm,
        confirmFieldName,
    } = useDeletionDialog(props);
    const [isDeleting, setIsDeleting] = useState(false);
    // Never delete on a failed check: the member may have connected records.
    const impactLoaded = impact !== null && fetchError === null;
    const isConfirmValid =
        impactLoaded && (!impact.has_connections || confirmMatches);

    const handleDelete = () => {
        if (!isConfirmValid || isDeleting) {
            return;
        }

        setIsDeleting(true);
        router.delete(destroyMember.url(member.id), {
            preserveScroll: true,
            onFinish: () => {
                setIsDeleting(false);
            },
            onSuccess: () => {
                setIsOpen(false);
                onSuccess?.();
            },
        });
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
            {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}

            <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
                <DialogHeader className="gap-1">
                    <div className="flex items-center gap-2 text-lg font-semibold text-destructive">
                        <AlertTriangle className="h-5 w-5" />
                        <DialogTitle>
                            {t('Delete Member')}: {member.full_name}
                        </DialogTitle>
                    </div>
                    <DialogDescription className="text-sm text-muted-foreground">
                        {t(
                            'This will safely archive the member using soft delete. Historical competition records and achievements are retained, while active squad rosters and coach associations will be disengaged.',
                        )}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-2">
                    <ImpactContent
                        loading={loading}
                        skeletonHeights={['h-20', 'h-24', 'h-14']}
                        error={fetchError}
                    >
                        {impact && (
                            <>
                                <ConnectedRecords impact={impact} />
                                <PreservedRecordsCard
                                    summary={impact.summary}
                                />
                                {impact.has_connections && (
                                    <ConfirmTextField
                                        id="confirm-input"
                                        className="space-y-2"
                                        prompt={t(
                                            'To confirm deletion, please type the member :field (:expected):',
                                        )}
                                        fieldName={confirmFieldName}
                                        expected={expectedConfirm}
                                        value={typedConfirm}
                                        onChange={setTypedConfirm}
                                    />
                                )}
                            </>
                        )}
                    </ImpactContent>
                </div>

                <DialogFooter className="gap-2 sm:gap-0">
                    <DialogClose asChild>
                        <Button variant="outline" disabled={isDeleting}>
                            {t('Cancel')}
                        </Button>
                    </DialogClose>
                    <Button
                        variant="destructive"
                        disabled={loading || !isConfirmValid || isDeleting}
                        onClick={handleDelete}
                    >
                        <BusyLabel busy={isDeleting} busyText={t('Deleting…')}>
                            <Trash2 className="mr-2 h-4 w-4" />
                            {t('Delete Member')}
                        </BusyLabel>
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
