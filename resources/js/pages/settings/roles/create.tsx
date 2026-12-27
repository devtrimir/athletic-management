import { Head, setLayoutProps } from '@inertiajs/react';
import RoleController from '@/actions/App/Http/Controllers/Settings/RoleController';
import Heading from '@/components/heading';
import { NewRoleForm } from '@/components/settings/roles/new-role-form';
import { FormPage } from '@/components/shared/form-page';
import { useTranslation } from '@/hooks/use-translation';

export default function Create() {
    const { t } = useTranslation();

    setLayoutProps({
        breadcrumbs: [
            { title: t('Roles'), href: RoleController.index.url() },
            { title: t('New role') },
        ],
    });

    return (
        <>
            <Head title={t('New role')} />
            <h1 className="sr-only">{t('New role')}</h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={t('New role')}
                    description={t(
                        'Create a custom role for this organization',
                    )}
                />
                <NewRoleForm />
            </FormPage>
        </>
    );
}
