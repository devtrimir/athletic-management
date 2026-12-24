import type { ReactNode } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import type { InchargeForm } from './use-incharge-form';

/** Frame shared by the three in-charge dialogs. It cannot be closed while saving. */
export function InchargeFormDialog({
    form,
    title,
    description,
    submitButton,
    className = 'sm:max-w-2xl',
    children,
}: {
    form: InchargeForm;
    title: string;
    description: string;
    submitButton: ReactNode;
    className?: string;
    children: ReactNode;
}) {
    const { t } = useTranslation();

    return (
        <Dialog
            open={form.isOpen}
            onOpenChange={(open) => {
                if (!open && !form.isSaving) {
                    form.close();
                }
            }}
        >
            <DialogContent className={className}>
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{description}</DialogDescription>
                </DialogHeader>
                <form className="space-y-5" onSubmit={form.submit}>
                    <InputError message={form.errorFor('team')} />
                    {children}
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={form.close}
                            disabled={form.isSaving}
                        >
                            {t('Cancel')}
                        </Button>
                        {submitButton}
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
