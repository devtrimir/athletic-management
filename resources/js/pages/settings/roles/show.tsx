import { Head, setLayoutProps, usePage } from '@inertiajs/react';
import RoleController from '@/actions/App/Http/Controllers/Settings/RoleController';
import Heading from '@/components/heading';
import { DeleteRoleCard } from '@/components/settings/roles/delete-role-card';
import type { Permission } from '@/components/settings/roles/permission-groups';
import { roleLabel } from '@/components/settings/roles/role-label';
import type { RoleOption } from '@/components/settings/roles/role-label';
import { RoleNameForm } from '@/components/settings/roles/role-name-form';
import {
    PERMISSIONS_FORM_ID,
    RolePermissionsForm,
    useRolePermissionsForm,
} from '@/components/settings/roles/role-permissions-form';
import { FormActionBar } from '@/components/shared/form-action-bar';
import { FormPage } from '@/components/shared/form-page';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';

export default function Show({
    role,
    permissions,
    role_permission_ids,
    user_count,
}: {
    role: RoleOption & { is_system: boolean };
    permissions: Permission[];
    role_permission_ids: number[];
    user_count: number;
}) {
    const { t } = useTranslation();
    const { locale } = usePage().props;
    const form = useRolePermissionsForm(role_permission_ids);

    const name = roleLabel(role, locale);
    const isAdmin = role.code === 'admin';
    const chosenText = t(':count of :total permissions selected')
        .replace(':count', String(form.data.permissions.length))
        .replace(':total', String(permissions.length));

    setLayoutProps({
        breadcrumbs: [
            { title: t('Roles'), href: RoleController.index.url() },
            { title: name },
        ],
    });

    return (
        <>
            <Head title={name} />
            <h1 className="sr-only">{name}</h1>

            <FormPage>
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <Heading
                        variant="small"
                        title={name}
                        description={
                            isAdmin
                                ? t(
                                      'The admin role always has all permissions.',
                                  )
                                : t('Choose what users with this role can do')
                        }
                    />
                    <div className="flex items-center gap-2">
                        {role.is_system && (
                            <Badge variant="secondary">{t('System')}</Badge>
                        )}
                        <Badge variant="outline" className="tabular-nums">
                            {t('Users')}: {user_count}
                        </Badge>
                    </div>
                </div>

                {!role.is_system && <RoleNameForm role={role} />}
                <RolePermissionsForm
                    roleId={role.id}
                    form={form}
                    permissions={permissions}
                    isLocked={isAdmin}
                />
                {!role.is_system && <DeleteRoleCard roleId={role.id} />}

                {!isAdmin && (
                    <FormActionBar
                        formId={PERMISSIONS_FORM_ID}
                        title={name}
                        note={chosenText}
                        submitLabel={t('Update permissions')}
                        isSaving={form.processing}
                        cancelUrl={RoleController.index.url()}
                    />
                )}
            </FormPage>
        </>
    );
}
