import { useForm } from '@inertiajs/react';
import { User } from 'lucide-react';
import type { FormEvent } from 'react';
import UserController from '@/actions/App/Http/Controllers/Settings/UserController';
import type { RoleOption } from '@/components/settings/roles/role-label';
import { FormActionBar } from '@/components/shared/form-action-bar';
import { FormCard } from '@/components/shared/form-card';
import { FormGrid } from '@/components/shared/form-grid';
import { useTranslation } from '@/hooks/use-translation';
import { RolesCard } from './roles-card';
import { PasswordFields, UserFields } from './user-fields';

const FORM_ID = 'new-user-form';

export function NewUserForm({ roles }: { roles: RoleOption[] }) {
    const { t } = useTranslation();
    const form = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        locale: 'hi',
        roles: [] as number[],
    });

    function submit(event: FormEvent): void {
        event.preventDefault();
        form.submit(UserController.store());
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
                        <PasswordFields form={form} isNewUser />
                    </FormGrid>
                </FormCard>
                <RolesCard
                    roles={roles}
                    selectedIds={form.data.roles}
                    error={form.errors.roles}
                    onChange={(ids) => form.setData('roles', ids)}
                />
            </form>
            <FormActionBar
                formId={FORM_ID}
                title={form.data.name || t('New user')}
                note={t('The user must set a new password at the first login.')}
                submitLabel={t('Create user')}
                isSaving={form.processing}
                cancelUrl={UserController.index.url()}
            />
        </>
    );
}
