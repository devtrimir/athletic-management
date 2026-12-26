import { SelectField } from '@/components/shared/select-field';
import { TextField } from '@/components/shared/text-fields';
import type { TextForm } from '@/components/shared/text-fields';
import { useTranslation } from '@/hooks/use-translation';

const LANGUAGE_OPTIONS = [
    { value: 'hi', label: 'Hindi' },
    { value: 'en', label: 'English' },
];

export function UserFields({
    form,
}: {
    form: TextForm<'name' | 'email' | 'locale'>;
}) {
    const { t } = useTranslation();

    return (
        <>
            <TextField
                form={form}
                name="name"
                label={t('Name')}
                maxLength={255}
                wide
                required
            />
            <TextField
                form={form}
                name="email"
                label={t('Email')}
                type="email"
                maxLength={255}
                wide
                required
            />
            <SelectField
                form={form}
                name="locale"
                label={t('Language')}
                options={LANGUAGE_OPTIONS}
            />
        </>
    );
}

/** A new password and its confirmation; optional for a user who already has one. */
export function PasswordFields({
    form,
    isNewUser = false,
}: {
    form: TextForm<'password' | 'password_confirmation'>;
    isNewUser?: boolean;
}) {
    const { t } = useTranslation();

    return (
        <>
            <TextField
                form={form}
                name="password"
                label={isNewUser ? t('Password') : t('New password')}
                type="password"
                autoComplete="new-password"
                wide
                required={isNewUser}
            />
            <TextField
                form={form}
                name="password_confirmation"
                label={
                    isNewUser
                        ? t('Confirm password')
                        : t('Confirm new password')
                }
                type="password"
                autoComplete="new-password"
                wide
                required={isNewUser}
            />
        </>
    );
}
