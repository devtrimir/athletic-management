import { Head, setLayoutProps } from '@inertiajs/react';
import UserController from '@/actions/App/Http/Controllers/Settings/UserController';
import Heading from '@/components/heading';
import type { RoleOption } from '@/components/settings/roles/role-label';
import { NewUserForm } from '@/components/settings/users/new-user-form';
import { FormPage } from '@/components/shared/form-page';
import { useTranslation } from '@/hooks/use-translation';

export default function Create({ roles }: { roles: RoleOption[] }) {
    const { t } = useTranslation();

    setLayoutProps({
        breadcrumbs: [
            { title: t('Users'), href: UserController.index.url() },
            { title: t('New user') },
        ],
    });

    return (
        <>
            <Head title={t('New user')} />
            <h1 className="sr-only">{t('New user')}</h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={t('New user')}
                    description={t('Add a new user to this organization')}
                />
                <NewUserForm roles={roles} />
            </FormPage>
        </>
    );
}
