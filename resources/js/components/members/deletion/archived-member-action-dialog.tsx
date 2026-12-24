import { router } from '@inertiajs/react';
import { RotateCcw, Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
    forceDestroy as forceDestroyMember,
    restore as restoreMember,
} from '@/actions/App/Http/Controllers/MemberController';
import { Badge } from '@/components/ui/badge';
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
import { ImpactContent } from './impact-content';
import { PreservedRecordsCard } from './preserved-records-card';
import { PurgeEligibility } from './purge-eligibility';
import type { DeletionDialogProps } from './types';
import { useDeletionDialog } from './use-deletion-dialog';

/** Restores an archived member, or deletes them for good when nothing is linked. */
export function ArchivedMemberActionDialog(props: DeletionDialogProps) {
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
    const [isRestoring, setIsRestoring] = useState(false);
    const [isPurging, setIsPurging] = useState(false);

    const handleRestore = () => {
        if (isRestoring || isPurging) {
            return;
        }

        setIsRestoring(true);
        router.post(
            restoreMember.url(member.id),
            {},
            {
                preserveScroll: true,
                onFinish: () => setIsRestoring(false),
                onSuccess: () => {
                    setIsOpen(false);
                    onSuccess?.();
                },
            },
        );
    };

    const handlePurge = () => {
        if (
            !confirmMatches ||
            isPurging ||
            isRestoring ||
            impact?.has_connections
        ) {
            return;
        }

        setIsPurging(true);
        router.delete(forceDestroyMember.url(member.id), {
            preserveScroll: true,
            onFinish: () => setIsPurging(false),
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
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-lg font-semibold text-amber-900 dark:text-amber-100">
                            <RotateCcw className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                            <DialogTitle>
                                {t('Archived Member')}: {member.full_name}
                            </DialogTitle>
                        </div>
                        <Badge
                            variant="outline"
                            className="border-amber-400 bg-amber-50 text-xs font-semibold text-amber-800 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-300"
                        >
                            {t('Archived')}
                        </Badge>
                    </div>
                    <DialogDescription className="text-sm text-muted-foreground">
                        {t(
                            'This member is currently archived (soft-deleted). You can restore this member back to active status, or permanently purge this record if there are no historical connections.',
                        )}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-2">
                    <ImpactContent
                        loading={loading}
                        skeletonHeights={['h-20', 'h-20']}
                        error={fetchError}
                    >
                        {impact && (
                            <>
                                <PreservedRecordsCard
                                    summary={impact.summary}
                                />
                                <PurgeEligibility impact={impact} />
                                {!impact.has_connections && (
                                    <ConfirmTextField
                                        id="purge-confirm-input"
                                        className="space-y-1.5"
                                        prompt={t(
                                            'To permanently delete, type the member :field (:expected):',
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

                <DialogFooter className="flex-col-reverse justify-end gap-2 sm:flex-row">
                    <DialogClose asChild>
                        <Button
                            variant="outline"
                            disabled={isRestoring || isPurging}
                        >
                            {t('Cancel')}
                        </Button>
                    </DialogClose>

                    <Button
                        type="button"
                        variant="outline"
                        className="border-emerald-600/50 font-medium text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 dark:border-emerald-600 dark:text-emerald-300 dark:hover:bg-emerald-950/40"
                        disabled={isRestoring || isPurging}
                        onClick={handleRestore}
                    >
                        <BusyLabel
                            busy={isRestoring}
                            busyText={t('Restoring…')}
                        >
                            <RotateCcw className="mr-2 h-4 w-4 text-emerald-600" />
                            {t('Restore Member')}
                        </BusyLabel>
                    </Button>

                    <Button
                        type="button"
                        variant="destructive"
                        disabled={
                            loading ||
                            impact?.has_connections ||
                            !confirmMatches ||
                            isPurging ||
                            isRestoring
                        }
                        title={
                            impact?.has_connections
                                ? t(
                                      'Cannot permanently delete member with historical records',
                                  )
                                : undefined
                        }
                        onClick={handlePurge}
                    >
                        <BusyLabel busy={isPurging} busyText={t('Deleting…')}>
                            <Trash2 className="mr-2 h-4 w-4" />
                            {t('Permanently Delete')}
                        </BusyLabel>
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
