import { Head, Link, router, usePage } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import RoleController from '@/actions/App/Http/Controllers/Settings/RoleController';
import { ConfirmationDialog } from '@/components/confirmation-dialog';
import { ListingCell } from '@/components/data-table/table-primitives';
import {
    SettingsListing,
    SettingsRowActions,
} from '@/components/settings/settings-listing';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';

type RoleRow = {
    id: number;
    code: string;
    name_hi: string;
    name_en: string;
    is_system: boolean;
    permissions_count: number;
    user_count: number;
};

export default function Index({ roles }: { roles: RoleRow[] }) {
    const { t } = useTranslation();
    const { locale } = usePage().props;
    const [deletingRole, setDeletingRole] = useState<RoleRow | null>(null);

    return (
        <>
            <Head title={t('Roles')} />
            <SettingsListing
                title={t('Roles')}
                description={t('Manage roles and their permissions')}
                actions={
                    <Button asChild size="sm">
                        <Link href={RoleController.create.url()}>
                            <Plus className="mr-1.5 h-4 w-4" />
                            {t('New role')}
                        </Link>
                    </Button>
                }
                columns={[
                    { label: t('Name') },
                    { label: t('Permissions'), width: '20%' },
                    { label: t('Users'), width: '20%' },
                ]}
                emptyText={t('No roles yet.')}
                rows={roles}
                renderCells={(role) => (
                    <>
                        <ListingCell>
                            <div className="flex items-center gap-2">
                                <span className="font-medium">
                                    {locale === 'hi'
                                        ? role.name_hi
                                        : role.name_en}
                                </span>
                                {role.is_system && (
                                    <Badge variant="secondary">
                                        {t('System')}
                                    </Badge>
                                )}
                            </div>
                            <p className="font-mono text-muted-foreground">
                                {role.code}
                            </p>
                        </ListingCell>
                        <ListingCell className="tabular-nums">
                            {role.permissions_count}
                        </ListingCell>
                        <ListingCell className="tabular-nums">
                            {role.user_count}
                        </ListingCell>
                        <SettingsRowActions
                            editUrl={RoleController.show.url(role.id)}
                            onDelete={
                                role.is_system
                                    ? undefined
                                    : () => setDeletingRole(role)
                            }
                        />
                    </>
                )}
            />

            <ConfirmationDialog
                open={deletingRole !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setDeletingRole(null);
                    }
                }}
                variant="destructive"
                title={t('Delete role')}
                description={t(
                    'Deleting a role will remove it from all users who hold it.',
                )}
                confirmLabel={t('Delete role')}
                onConfirm={() => {
                    if (deletingRole) {
                        router.delete(
                            RoleController.destroy.url(deletingRole.id),
                            {
                                onSuccess: () => setDeletingRole(null),
                            },
                        );
                    }
                }}
            />
        </>
    );
}

Index.layout = {
    breadcrumbs: [{ title: 'Roles', href: RoleController.index.url() }],
};
