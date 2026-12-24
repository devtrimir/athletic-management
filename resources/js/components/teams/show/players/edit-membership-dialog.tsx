import { MEMBER_ROLES } from '@/components/teams/team-roles';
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useTranslation } from '@/hooks/use-translation';
import type { EditMembership } from './use-edit-membership';

export function EditMembershipDialog({
    editMembership,
}: {
    editMembership: EditMembership;
}) {
    const { t } = useTranslation();
    const { open, data, setData, cancel, submit } = editMembership;

    return (
        <Dialog open={open} onOpenChange={(next) => !next && cancel()}>
            <DialogContent className="sm:max-w-md" aria-describedby={undefined}>
                <DialogHeader>
                    <DialogTitle>{t('Edit membership')}</DialogTitle>
                </DialogHeader>
                <form onSubmit={submit} className="space-y-4">
                    <div className="grid gap-2">
                        <Label htmlFor="edit-member-role">{t('Role')}</Label>
                        <Select
                            value={data.role}
                            onValueChange={(role) => setData({ ...data, role })}
                        >
                            <SelectTrigger
                                id="edit-member-role"
                                className="w-full"
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {MEMBER_ROLES.map((role) => (
                                    <SelectItem key={role} value={role}>
                                        {t(role)}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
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
                        <div className="grid gap-2">
                            <Label htmlFor="edit-member-left">
                                {t('Left on')}
                            </Label>
                            <Input
                                id="edit-member-left"
                                type="date"
                                value={data.left_on}
                                onChange={(event) =>
                                    setData({
                                        ...data,
                                        left_on: event.target.value,
                                    })
                                }
                            />
                        </div>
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
