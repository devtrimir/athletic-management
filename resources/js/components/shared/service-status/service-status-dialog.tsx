import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { FormField } from '@/components/shared/form-field';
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
import { useStatusOptions } from '@/hooks/use-status-options';
import { useTranslation } from '@/hooks/use-translation';
import { todayIsoDate } from '@/lib/dates';
import type { StatusModule } from '@/lib/service-status';

export function ServiceStatusDialog({
    module,
    currentStatus,
    saveUrl,
    open,
    onOpenChange,
}: {
    module: StatusModule;
    currentStatus: string;
    /** Address that records the change. */
    saveUrl: string;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const { t } = useTranslation();
    const statusOptions = useStatusOptions(module);
    const form = useForm({
        status: currentStatus,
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

        form.post(saveUrl, {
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
                            {t('Record this change in the status history.')}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <FormField
                            label={t('Status')}
                            htmlFor="service-status"
                            error={errors.status}
                        >
                            <Select
                                value={data.status}
                                onValueChange={(status) =>
                                    setData('status', status)
                                }
                            >
                                <SelectTrigger id="service-status">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {statusOptions.forForm.map(
                                        ({ value, label }) => (
                                            <SelectItem
                                                key={value}
                                                value={value}
                                            >
                                                {label}
                                            </SelectItem>
                                        ),
                                    )}
                                </SelectContent>
                            </Select>
                        </FormField>
                        <FormField
                            label={t('Effective date')}
                            htmlFor="service-status-effective-on"
                            error={errors.effective_on}
                        >
                            <Input
                                id="service-status-effective-on"
                                type="date"
                                value={data.effective_on}
                                onChange={(event) =>
                                    setData('effective_on', event.target.value)
                                }
                            />
                        </FormField>
                        <FormField
                            label={t('Reason')}
                            htmlFor="service-status-reason"
                            error={errors.reason}
                        >
                            <Input
                                id="service-status-reason"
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
