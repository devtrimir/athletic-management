import { FormField } from '@/components/members/form/form-field';
import {
    MemberRoleField,
    SessionField,
} from '@/components/teams/roster-fields';
import type { Session } from '@/components/teams/show/types';
import { Input } from '@/components/ui/input';
import { useTranslation } from '@/hooks/use-translation';
import type { Backfill } from './use-backfill';

/** Values used for the chosen athletes, and for pasted rows that leave them out. */
export function BackfillFields({
    backfill,
    sessions,
}: {
    backfill: Backfill;
    sessions: Session[];
}) {
    const { t } = useTranslation();
    const { data, errors, setField } = backfill;

    return (
        <div className="grid gap-4 md:grid-cols-3">
            <SessionField
                id="backfill-session"
                value={data.session_id}
                onChange={(value) => setField('session_id', value)}
                error={errors.session_id}
                sessions={sessions}
            />
            <MemberRoleField
                id="backfill-role"
                value={data.role}
                onChange={(value) => setField('role', value)}
                error={errors.role}
            />
            <FormField
                label={t('Joined on')}
                htmlFor="backfill-joined"
                error={errors.joined_on}
            >
                <Input
                    id="backfill-joined"
                    type="date"
                    value={data.joined_on}
                    onChange={(event) =>
                        setField('joined_on', event.target.value)
                    }
                />
            </FormField>
            <FormField
                label={t('Left on')}
                htmlFor="backfill-left"
                error={errors.left_on}
            >
                <Input
                    id="backfill-left"
                    type="date"
                    value={data.left_on}
                    onChange={(event) =>
                        setField('left_on', event.target.value)
                    }
                />
            </FormField>
            <div className="md:col-span-2">
                <FormField
                    label={t('Removal reason')}
                    htmlFor="backfill-reason"
                    error={errors.reason}
                >
                    <Input
                        id="backfill-reason"
                        value={data.reason}
                        onChange={(event) =>
                            setField('reason', event.target.value)
                        }
                    />
                </FormField>
            </div>
        </div>
    );
}
