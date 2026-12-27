import { useForm } from '@inertiajs/react';
import { KeyRound, User, UserCheck } from 'lucide-react';
import type { FormEvent } from 'react';
import UserController from '@/actions/App/Http/Controllers/Settings/UserController';
import type { RoleOption } from '@/components/settings/roles/role-label';
import { CheckboxField } from '@/components/shared/checkbox-field';
import { FormActionBar } from '@/components/shared/form-action-bar';
import { FormCard } from '@/components/shared/form-card';
import { FormGrid } from '@/components/shared/form-grid';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { RolesCard } from './roles-card';
import { PasswordFields, UserFields } from './user-fields';

const FORM_ID = 'edit-user-form';

export type EditableUser = {
    id: number;
    name: string;
    email: string;
    locale: string;
    is_active: boolean;
    role_ids: number[];
};

/** The roles are saved on their own, by a separate route of the server. */
function UserRolesForm({
    user,
    roles,
}: {
    user: EditableUser;
    roles: RoleOption[];
}) {
    const { t } = useTranslation();
    const form = useForm({ roles: user.role_ids });

    function submit(event: FormEvent): void {
        event.preventDefault();
        form.submit(UserController.updateRoles(user.id));
    }

    return (
        <form onSubmit={submit}>
            <RolesCard
                roles={roles}
                selectedIds={form.data.roles}
                error={form.errors.roles}
                aside={
                    <Button size="sm" disabled={form.processing}>
                        {t('Update roles')}
                    </Button>
                }
                onChange={(ids) => form.setData('roles', ids)}
            />
        </form>
    );
}

export function EditUserForm({
    user,
    roles,
}: {
    user: EditableUser;
    roles: RoleOption[];
}) {
    const { t } = useTranslation();
    const form = useForm({
        name: user.name,
        email: user.email,
        locale: user.locale,
        is_active: user.is_active,
        password: '',
        password_confirmation: '',
    });

    function submit(event: FormEvent): void {
        event.preventDefault();
        form.submit(UserController.update(user.id));
    }

    return (
        <>
            <form id={FORM_ID} onSubmit={submit} className="space-y-6">
                <FormCard
                    icon={User}
                    title={t('User details')}
                    description={t('Name, login and language')}
                >
                    <FormGrid>
                        <UserFields form={form} />
                    </FormGrid>
                </FormCard>
                <FormCard
                    icon={UserCheck}
                    title={t('Account status')}
                    description={t('Only an active user can log in')}
                >
                    <CheckboxField
                        label={t('User is active')}
                        checked={form.data.is_active}
                        error={form.errors.is_active}
                        onChange={(checked) =>
                            form.setData('is_active', checked)
                        }
                    />
                </FormCard>
                <FormCard
                    icon={KeyRound}
                    title={t('Reset password')}
                    description={t(
                        'Leave blank to keep the current password. Setting a new password will require the user to change it on next login.',
                    )}
                >
                    <FormGrid>
                        <PasswordFields form={form} />
                    </FormGrid>
                </FormCard>
            </form>
            <UserRolesForm user={user} roles={roles} />
            <FormActionBar
                formId={FORM_ID}
                title={form.data.name || user.name}
                note={t('Roles are saved with their own button.')}
                submitLabel={t('Save changes')}
                isSaving={form.processing}
                cancelUrl={UserController.index.url()}
            />
        </>
    );
}
