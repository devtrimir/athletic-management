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
import { CertificationFormFields } from './certification-form-fields';
import type { CoachCertification } from './types';
import { useCertificationForm } from './use-certification-form';

type CertificationFormProps = {
    coachId: number;
    /** The certification to edit, or null to add one. */
    certification: CoachCertification | null;
    onClose: () => void;
};

function CertificationFormBody({
    coachId,
    certification,
    onClose,
}: CertificationFormProps) {
    const { t } = useTranslation();
    const { form, submit } = useCertificationForm({
        coachId,
        certification,
        onSaved: onClose,
    });

    return (
        <form onSubmit={submit} className="w-full min-w-0">
            <DialogHeader>
                <DialogTitle>
                    {certification
                        ? t('Edit certification')
                        : t('Add certification')}
                </DialogTitle>
                <DialogDescription>
                    {t(
                        'Save one certification without changing the full coach profile.',
                    )}
                </DialogDescription>
            </DialogHeader>
            <CertificationFormFields
                form={form}
                currentFile={certification?.attachment ?? null}
            />
            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    {t('Cancel')}
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {certification
                        ? t('Update certification')
                        : t('Save certification')}
                </Button>
            </DialogFooter>
        </form>
    );
}

export function CertificationFormDialog({
    open,
    ...formProps
}: CertificationFormProps & { open: boolean }) {
    return (
        <Dialog
            open={open}
            onOpenChange={(isOpen) => !isOpen && formProps.onClose()}
        >
            <DialogContent className="overflow-x-hidden sm:max-w-2xl">
                {/* Exists only while the dialog is open, so each opening starts fresh. */}
                <CertificationFormBody {...formProps} />
            </DialogContent>
        </Dialog>
    );
}
