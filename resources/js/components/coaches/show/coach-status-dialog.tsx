import { router } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { store as storeCoachStatus } from '@/actions/App/Http/Controllers/CoachStatusController';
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
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useTranslation } from '@/hooks/use-translation';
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
    const today = new Date().toISOString().slice(0, 10);
    const [status, setStatus] = useState(coach.coach_status ?? 'ACTIVE');
    const [effectiveOn, setEffectiveOn] = useState(today);
    const [reason, setReason] = useState('');

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        router.post(
            storeCoachStatus.url(coach),
            {
                status,
                effective_on: effectiveOn,
                reason,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setReason('');
                    onOpenChange(false);
                },
            },
        );
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <form onSubmit={submit}>
                    <DialogHeader>
                        <DialogTitle>{t('Change status')}</DialogTitle>
                        <DialogDescription>
                            {t('Record this change in coach status history.')}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-1.5">
                            <Label>{t('Status')}</Label>
                            <Select value={status} onValueChange={setStatus}>
                                <SelectTrigger>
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
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="coach-status-effective-on">
                                {t('Effective date')}
                            </Label>
                            <Input
                                id="coach-status-effective-on"
                                type="date"
                                value={effectiveOn}
                                onChange={(event) =>
                                    setEffectiveOn(event.target.value)
                                }
                            />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="coach-status-reason">
                                {t('Reason')}
                            </Label>
                            <Input
                                id="coach-status-reason"
                                value={reason}
                                onChange={(event) =>
                                    setReason(event.target.value)
                                }
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            {t('Cancel')}
                        </Button>
                        <Button type="submit" disabled={!effectiveOn}>
                            {t('Save status')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
