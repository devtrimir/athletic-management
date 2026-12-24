import { UserPlus } from 'lucide-react';
import InputError from '@/components/input-error';
import type { MemberOption } from '@/components/member-picker';
import type { Session, SportOption } from '@/components/teams/show/types';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import { AthleteFilters } from './athlete-filters';
import type { RosterTeam } from './availability';
import { AvailableAthletes } from './available-athletes';
import { ManualSearch } from './manual-search';
import { MembershipFields } from './membership-fields';
import { SelectedAthletes } from './selected-athletes';
import { useAddMember } from './use-add-member';

type AddMemberFormProps = {
    team: RosterTeam;
    sessions: Session[];
    sports?: SportOption[];
    selectedSessionId: number | null;
    onSaved: (added: MemberOption[]) => void;
    onCancel: () => void;
};

function AddMemberForm({
    team,
    sessions,
    sports = [],
    selectedSessionId,
    onSaved,
    onCancel,
}: AddMemberFormProps) {
    const { t } = useTranslation();
    const addMember = useAddMember({ team, selectedSessionId, onSaved });
    const { form, selected, submit } = addMember;
    const errors: Record<string, string | undefined> = form.errors;

    return (
        <>
            <AthleteFilters addMember={addMember} sports={sports} />
            <form onSubmit={submit} className="space-y-4">
                <AvailableAthletes addMember={addMember} />
                <ManualSearch addMember={addMember} />
                <InputError
                    message={errors.member_ids ?? errors['member_ids.0']}
                />
                <SelectedAthletes addMember={addMember} />
                <MembershipFields form={form} sessions={sessions} />
                <div className="flex gap-2">
                    <Button
                        type="submit"
                        size="sm"
                        disabled={form.processing || selected.length === 0}
                    >
                        {selected.length > 1
                            ? t('Add selected (:count)').replace(
                                  ':count',
                                  String(selected.length),
                              )
                            : t('Add member')}
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={onCancel}
                    >
                        {t('Cancel')}
                    </Button>
                </div>
            </form>
        </>
    );
}

export function AddMemberDialog({
    open,
    onOpenChange,
    onAdded,
    ...formProps
}: Omit<AddMemberFormProps, 'onSaved' | 'onCancel'> & {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onAdded?: (members: MemberOption[]) => void;
}) {
    const { t } = useTranslation();

    function handleSaved(added: MemberOption[]) {
        onAdded?.(added);
        onOpenChange(false);
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className="max-h-[92vh] overflow-y-auto sm:max-w-2xl"
                aria-describedby={undefined}
            >
                <DialogHeader>
                    <div className="mb-1 inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-medium tracking-wide text-sky-700 dark:border-sky-900/50 dark:bg-sky-950 dark:text-sky-200">
                        <UserPlus className="mr-1.5 h-3.5 w-3.5" />
                        {t('Team roster')}
                    </div>
                    <DialogTitle className="text-lg">
                        {t('Add member')}
                    </DialogTitle>
                    <p className="text-sm text-muted-foreground">
                        {t('Add one or more active athletes for this session.')}
                    </p>
                </DialogHeader>
                {/* Exists only while the dialog is open, so each opening starts empty. */}
                <AddMemberForm
                    {...formProps}
                    onSaved={handleSaved}
                    onCancel={() => onOpenChange(false)}
                />
            </DialogContent>
        </Dialog>
    );
}
