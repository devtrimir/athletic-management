import { FormField } from '@/components/members/form/form-field';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useTranslation } from '@/hooks/use-translation';
import { MEMBER_ROLES } from './team-roles';

type RosterFieldProps = {
    id: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
};

export function SessionField({
    id,
    value,
    onChange,
    error,
    sessions,
}: RosterFieldProps & { sessions: { id: number; name: string }[] }) {
    const { t } = useTranslation();

    return (
        <FormField label={t('Session')} htmlFor={id} error={error}>
            <Select value={value} onValueChange={onChange}>
                <SelectTrigger id={id} className="w-full">
                    <SelectValue placeholder={t('Select session')} />
                </SelectTrigger>
                <SelectContent>
                    {sessions.map((session) => (
                        <SelectItem key={session.id} value={String(session.id)}>
                            {session.name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </FormField>
    );
}

export function MemberRoleField({
    id,
    value,
    onChange,
    error,
}: RosterFieldProps) {
    const { t } = useTranslation();

    return (
        <FormField label={t('Role')} htmlFor={id} error={error}>
            <Select value={value} onValueChange={onChange}>
                <SelectTrigger id={id} className="w-full">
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
    );
}
