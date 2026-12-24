import { FormField } from '@/components/members/form/form-field';
import {
    MemberRoleField,
    SessionField,
} from '@/components/teams/roster-fields';
import type { Session } from '@/components/teams/show/types';
import { Input } from '@/components/ui/input';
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
            <SessionField
                id="dlg-add-member-session"
                value={data.session_id}
                onChange={(value) => setData('session_id', value)}
                error={errors.session_id}
                sessions={sessions}
            />
            <MemberRoleField
                id="dlg-add-member-role"
                value={data.role}
                onChange={(value) => setData('role', value)}
                error={errors.role}
            />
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
