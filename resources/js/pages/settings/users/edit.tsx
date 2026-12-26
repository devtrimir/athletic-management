import { Head, setLayoutProps } from '@inertiajs/react';
import UserController from '@/actions/App/Http/Controllers/Settings/UserController';
import Heading from '@/components/heading';
import type { RoleOption } from '@/components/settings/roles/role-label';
import { EditUserForm } from '@/components/settings/users/edit-user-form';
import type { EditableUser } from '@/components/settings/users/edit-user-form';
import { FormPage } from '@/components/shared/form-page';
import { useTranslation } from '@/hooks/use-translation';

export default function Edit({
    user,
    roles,
}: {
    user: EditableUser;
    roles: RoleOption[];
}) {
    const { t } = useTranslation();

    setLayoutProps({
        breadcrumbs: [
            { title: t('Users'), href: UserController.index.url() },
            { title: user.name, href: UserController.edit.url(user.id) },
        ],
    });

    return (
        <>
            <Head title={`${t('Edit user')} — ${user.name}`} />
            <h1 className="sr-only">{t('Edit user')}</h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={t('Edit user')}
                    description={user.name}
                />
                <EditUserForm user={user} roles={roles} />
            </FormPage>
        </>
    );
}
