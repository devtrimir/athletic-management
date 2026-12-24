import { FormField } from '@/components/members/form/form-field';
import type { Session } from '@/components/teams/show/types';
import { MEMBER_ROLES } from '@/components/teams/team-roles';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useTranslation } from '@/hooks/use-translation';
import type { AddMember } from './use-add-member';

/** Session, role and joining date given to every chosen athlete. */
export function MembershipFields({
    form,
    sessions,
}: {
    form: AddMember['form'];
    sessions: Session[];
}) {
    const { t } = useTranslation();
    const { data, setData, errors } = form;

    return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <FormField
                label={t('Session')}
                htmlFor="dlg-add-member-session"
                error={errors.session_id}
            >
                <Select
                    value={data.session_id}
                    onValueChange={(value) => setData('session_id', value)}
                >
                    <SelectTrigger
                        id="dlg-add-member-session"
                        className="w-full"
                    >
                        <SelectValue placeholder={t('Select session')} />
                    </SelectTrigger>
                    <SelectContent>
                        {sessions.map(({ id, name }) => (
                            <SelectItem key={id} value={String(id)}>
                                {name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </FormField>
            <FormField
                label={t('Role')}
                htmlFor="dlg-add-member-role"
                error={errors.role}
            >
                <Select
                    value={data.role}
                    onValueChange={(value) => setData('role', value)}
                >
                    <SelectTrigger id="dlg-add-member-role" className="w-full">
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
            </FormField>
            <FormField
                label={t('Joined on')}
                htmlFor="dlg-add-member-joined"
                error={errors.joined_on}
            >
                <Input
                    id="dlg-add-member-joined"
                    type="date"
                    value={data.joined_on}
                    onChange={(event) =>
                        setData('joined_on', event.target.value)
                    }
                />
            </FormField>
        </div>
    );
}
