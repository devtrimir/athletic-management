import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { store as storeCoachStatus } from '@/actions/App/Http/Controllers/CoachStatusController';
import { FormField } from '@/components/members/form/form-field';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useTranslation } from '@/hooks/use-translation';
import { todayIsoDate } from '@/lib/dates';
import type { Coach } from './types';

const COACH_STATUSES = [
    'ACTIVE',
    'INACTIVE',
    'TRANSFERRED',
    'RETIRED',
    'RESIGNED',
    'DISMISSED',
    'DECEASED',
    'SUSPENDED',
] as const;

export function CoachStatusDialog({
    coach,
    open,
    onOpenChange,
}: {
    coach: Coach;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const { t } = useTranslation();
    const form = useForm({
        status: coach.coach_status ?? 'ACTIVE',
        effective_on: todayIsoDate(),
        reason: '',
    });
    const { data, setData, errors } = form;

    function changeOpen(isOpen: boolean): void {
        form.clearErrors();
        onOpenChange(isOpen);
    }

    function submit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();

        form.post(storeCoachStatus.url(coach), {
            preserveScroll: true,
            onSuccess: () => {
                setData('reason', '');
                changeOpen(false);
            },
        });
    }

    return (
        <Dialog open={open} onOpenChange={changeOpen}>
            <DialogContent className="sm:max-w-md">
                <form onSubmit={submit}>
                    <DialogHeader>
                        <DialogTitle>{t('Change status')}</DialogTitle>
                        <DialogDescription>
                            {t('Record this change in coach status history.')}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <FormField
                            label={t('Status')}
                            htmlFor="coach-status"
                            error={errors.status}
                        >
                            <Select
                                value={data.status}
                                onValueChange={(status) =>
                                    setData('status', status)
                                }
                            >
                                <SelectTrigger id="coach-status">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {COACH_STATUSES.map((option) => (
                                        <SelectItem key={option} value={option}>
                                            {t(option)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </FormField>
                        <FormField
                            label={t('Effective date')}
                            htmlFor="coach-status-effective-on"
                            error={errors.effective_on}
                        >
                            <Input
                                id="coach-status-effective-on"
                                type="date"
                                value={data.effective_on}
                                onChange={(event) =>
                                    setData('effective_on', event.target.value)
                                }
                            />
                        </FormField>
                        <FormField
                            label={t('Reason')}
                            htmlFor="coach-status-reason"
                            error={errors.reason}
                        >
                            <Input
                                id="coach-status-reason"
                                value={data.reason}
                                onChange={(event) =>
                                    setData('reason', event.target.value)
                                }
                            />
                        </FormField>
                    </div>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => changeOpen(false)}
                        >
                            {t('Cancel')}
                        </Button>
                        <Button
                            type="submit"
                            disabled={!data.effective_on || form.processing}
                        >
                            {t('Save status')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
