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
import { SportFormFields } from './sport-form-fields';
import type { CoachSport, SportOption, TierOption } from './types';
import { useSportForm } from './use-sport-form';

type SportFormProps = {
    coachId: number;
    /** The sport to edit, or null to add one. */
    sport: CoachSport | null;
    sportOptions: SportOption[];
    tiers: TierOption[];
    onClose: () => void;
};

function SportFormBody({
    coachId,
    sport,
    sportOptions,
    tiers,
    onClose,
}: SportFormProps) {
    const { t } = useTranslation();
    const { form, submit } = useSportForm({ coachId, sport, onSaved: onClose });

    return (
        <form onSubmit={submit}>
            <DialogHeader>
                <DialogTitle>
                    {sport ? t('Edit sport') : t('Add sport')}
                </DialogTitle>
                <DialogDescription>
                    {t(
                        'Save one sport specialization without changing the full coach profile.',
                    )}
                </DialogDescription>
            </DialogHeader>
            <SportFormFields
                form={form}
                sportOptions={sportOptions}
                tiers={tiers}
            />
            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    {t('Cancel')}
                </Button>
                <Button
                    type="submit"
                    disabled={form.processing || form.data.sport_id === ''}
                >
                    {t('Save sport')}
                </Button>
            </DialogFooter>
        </form>
    );
}

export function SportFormDialog({
    open,
    ...formProps
}: SportFormProps & { open: boolean }) {
    return (
        <Dialog
            open={open}
            onOpenChange={(isOpen) => !isOpen && formProps.onClose()}
        >
            <DialogContent className="sm:max-w-2xl">
                {/* Exists only while the dialog is open, so each opening starts fresh. */}
                <SportFormBody {...formProps} />
            </DialogContent>
        </Dialog>
    );
}
