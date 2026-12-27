import { MemberRoleField } from '@/components/teams/roster-fields';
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
import { useTranslation } from '@/hooks/use-translation';
import type { EditMembership } from './use-edit-membership';

export function EditMembershipDialog({
    editMembership,
}: {
    editMembership: EditMembership;
}) {
    const { t } = useTranslation();
    const { open, hasLeft, data, setData, cancel, submit } = editMembership;

    return (
        <Dialog open={open} onOpenChange={(next) => !next && cancel()}>
            <DialogContent className="sm:max-w-md" aria-describedby={undefined}>
                <DialogHeader>
                    <DialogTitle>{t('Edit membership')}</DialogTitle>
                </DialogHeader>
                <form onSubmit={submit} className="space-y-4">
                    <MemberRoleField
                        id="edit-member-role"
                        value={data.role}
                        onChange={(role) => setData({ ...data, role })}
                    />
                    <div className="grid grid-cols-2 gap-3">
                        <div className="grid gap-2">
                            <Label htmlFor="edit-member-joined">
                                {t('Joined on')}
                            </Label>
                            <Input
                                id="edit-member-joined"
                                type="date"
                                value={data.joined_on}
                                onChange={(event) =>
                                    setData({
                                        ...data,
                                        joined_on: event.target.value,
                                    })
                                }
                            />
                        </div>
                        {hasLeft && (
                            <div className="grid gap-2">
                                <Label htmlFor="edit-member-left">
                                    {t('Left on')}
                                </Label>
                                <Input
                                    id="edit-member-left"
                                    type="date"
                                    required
                                    min={data.joined_on || undefined}
                                    value={data.left_on}
                                    onChange={(event) =>
                                        setData({
                                            ...data,
                                            left_on: event.target.value,
                                        })
                                    }
                                />
                            </div>
                        )}
                    </div>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={cancel}
                        >
                            {t('Cancel')}
                        </Button>
                        <Button type="submit">{t('Save')}</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
