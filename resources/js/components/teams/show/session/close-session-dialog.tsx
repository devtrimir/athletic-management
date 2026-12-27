import { AlertTriangle } from 'lucide-react';
import { DatePicker } from '@/components/date-picker';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from '@/hooks/use-translation';
import type { CloseSession } from './use-close-session';

export function CloseSessionDialog({
    closeSession,
}: {
    closeSession: CloseSession;
}) {
    const { t } = useTranslation();
    const { open, form, cancel, submit } = closeSession;
    const { data, setData, errors, processing } = form;

    return (
        <Dialog open={open} onOpenChange={(next) => !next && cancel()}>
            <DialogContent className="sm:max-w-lg" aria-describedby={undefined}>
                <DialogHeader>
                    <div className="mb-2 inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium tracking-wide text-amber-700 dark:border-amber-900/50 dark:bg-amber-950 dark:text-amber-200">
                        <AlertTriangle className="mr-1.5 h-3.5 w-3.5" />
                        {t('Session closure')}
                    </div>
                    <DialogTitle>{t('Mark session inactive')}</DialogTitle>
                </DialogHeader>
                <form onSubmit={submit} className="space-y-4">
                    <input
                        type="hidden"
                        name="session_id"
                        value={data.session_id}
                    />
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-100">
                        {t(
                            'This will close active players in the selected session and mark them inactive.',
                        )}
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="close-session-date">
                            {t('Closed on')}{' '}
                            <span className="text-destructive">*</span>
                        </Label>
                        <DatePicker
                            id="close-session-date"
                            value={data.closed_on}
                            onChange={(value) => setData('closed_on', value)}
                        />
                        <InputError message={errors.closed_on} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="close-session-reason">
                            {t('Reason')}{' '}
                            <span className="text-destructive">*</span>
                        </Label>
                        <Textarea
                            id="close-session-reason"
                            className="min-h-20"
                            value={data.reason}
                            onChange={(event) =>
                                setData('reason', event.target.value)
                            }
                        />
                        <InputError message={errors.reason} />
                    </div>
                    <label className="flex items-start gap-2 rounded-lg border p-3 text-sm">
                        <Checkbox
                            checked={data.remove_coaches}
                            onCheckedChange={(checked) =>
                                setData('remove_coaches', Boolean(checked))
                            }
                        />
                        <span>
                            {t(
                                'Also remove current coaches from this session.',
                            )}
                        </span>
                    </label>
                    <InputError message={errors.remove_coaches} />
                    <label className="flex items-start gap-2 rounded-lg border p-3 text-sm">
                        <Checkbox
                            checked={data.preserve_members}
                            onCheckedChange={(checked) =>
                                setData('preserve_members', Boolean(checked))
                            }
                        />
                        <span>
                            {t(
                                'Keep active players in this session (do not remove them from roster).',
                            )}
                        </span>
                    </label>
                    <InputError message={errors.preserve_members} />
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={cancel}
                        >
                            {t('Cancel')}
                        </Button>
                        <Button
                            type="submit"
                            variant="destructive"
                            disabled={
                                processing ||
                                !data.closed_on ||
                                !data.reason.trim()
                            }
                        >
                            {t('Mark inactive')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
