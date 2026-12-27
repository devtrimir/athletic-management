import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import RoleController from '@/actions/App/Http/Controllers/Settings/RoleController';
import InputError from '@/components/input-error';
import { FormCard } from '@/components/shared/form-card';
import { useTranslation } from '@/hooks/use-translation';
import { PermissionGroupRow } from './permission-group-row';
import { permissionSections } from './permission-groups';
import type { Permission } from './permission-groups';

export const PERMISSIONS_FORM_ID = 'role-permissions-form';

export function useRolePermissionsForm(permissionIds: number[]) {
    return useForm({ permissions: permissionIds });
}

/** All permissions, in one card for each part of the application. */
export function RolePermissionsForm({
    roleId,
    form,
    permissions,
    isLocked,
}: {
    roleId: number;
    form: ReturnType<typeof useRolePermissionsForm>;
    permissions: Permission[];
    isLocked: boolean;
}) {
    const { t } = useTranslation();

    function submit(event: FormEvent): void {
        event.preventDefault();
        form.submit(RoleController.updatePermissions(roleId), {
            preserveScroll: true,
        });
    }

    return (
        <form id={PERMISSIONS_FORM_ID} onSubmit={submit} className="grid gap-6">
            <InputError message={form.errors.permissions} />
            {permissionSections(permissions).map((section) => (
                <FormCard
                    key={section.title}
                    icon={section.icon}
                    title={t(section.title)}
                    description={t(section.description)}
                    className="@container divide-y p-0"
                >
                    {section.groups.map((group) => (
                        <PermissionGroupRow
                            key={group.group}
                            group={group}
                            selectedIds={form.data.permissions}
                            isLocked={isLocked}
                            onChange={(ids) => form.setData('permissions', ids)}
                        />
                    ))}
                </FormCard>
            ))}
        </form>
    );
}
