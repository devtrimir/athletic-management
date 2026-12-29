import { AlertTriangle } from 'lucide-react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from '@/hooks/use-translation';
import type { RemoveMembers } from './use-remove-members';

export function RemoveMembersDialog({
    removeMembers,
}: {
    removeMembers: RemoveMembers;
}) {
    const { t } = useTranslation();
    const {
        open,
        names,
        leftOn,
        setLeftOn,
        reason,
        setReason,
        errors,
        canSubmit,
        cancel,
        submit,
    } = removeMembers;

    return (
        <Dialog open={open} onOpenChange={(next) => !next && cancel()}>
            <DialogContent
                className="max-h-[86vh] w-[96vw] max-w-[1100px] overflow-hidden xl:max-w-[1250px]"
                aria-describedby={undefined}
            >
                <DialogHeader>
                    <div className="mb-2 inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-medium tracking-wide text-rose-700 dark:border-rose-900/50 dark:bg-rose-950 dark:text-rose-200">
                        <AlertTriangle className="mr-1.5 h-3.5 w-3.5" />
                        {t('Roster change')}
                    </div>
                    <DialogTitle>
                        {names.length > 1
                            ? t('Remove selected members')
                            : t('Remove member')}
                    </DialogTitle>
                </DialogHeader>
                <p className="text-sm text-muted-foreground">
                    {t(
                        'Selected players will be removed for this session and preserved in history.',
                    )}
                </p>
                <div className="max-h-[calc(86vh-14rem)] space-y-4 overflow-y-auto pr-2">
                    {names.length > 0 && (
                        <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 dark:border-rose-900/50 dark:bg-rose-950/40">
                            <div className="mb-2 text-xs font-medium tracking-wide text-rose-700 uppercase dark:text-rose-200">
                                {t('Selected records')}
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                {names.map((name, index) => (
                                    <span
                                        key={index}
                                        className="rounded-full border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-900 dark:border-rose-900/60 dark:bg-slate-900"
                                    >
                                        {name}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                    <div className="grid gap-2">
                        <div>
                            <Label htmlFor="remove-member-left">
                                {t('Left on')}{' '}
                                <span className="text-destructive">*</span>
                            </Label>
                            <p className="text-xs text-muted-foreground">
                                {t(
                                    'The date player leaves this session roster',
                                )}
                            </p>
                        </div>
                        <Input
                            id="remove-member-left"
                            type="date"
                            value={leftOn}
                            onChange={(event) => setLeftOn(event.target.value)}
                        />
                        <InputError message={errors.left_on} />
                    </div>
                    <div className="grid gap-2">
                        <div>
                            <Label htmlFor="remove-member-reason">
                                {t('Removal reason')}{' '}
                                <span className="text-destructive">*</span>
                            </Label>
                            <p className="text-xs text-muted-foreground">
                                {t('Reason is required for audit trail')}
                            </p>
                        </div>
                        <Textarea
                            className="min-h-20"
                            id="remove-member-reason"
                            value={reason}
                            onChange={(event) => setReason(event.target.value)}
                        />
                    </div>
                </div>
                <DialogFooter className="mt-2">
                    <Button type="button" variant="outline" onClick={cancel}>
                        {t('Cancel')}
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        disabled={!canSubmit}
                        onClick={submit}
                    >
                        {t('Remove')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
