import { Head, Link, usePage } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useMemo } from 'react';
import UserController from '@/actions/App/Http/Controllers/Settings/UserController';
import {
    activeStatusOptions,
    distinctOptions,
} from '@/components/data-table/filter-pill/filter-options';
import { OptionFilterPill } from '@/components/data-table/filter-pill/option-filter-pill';
import { ListingCell } from '@/components/data-table/table-primitives';
import {
    ActiveBadge,
    SettingsListing,
    SettingsRowActions,
} from '@/components/settings/settings-listing';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { matchesOption, useLocalFilters } from '@/hooks/use-listing-filters';
import { useTranslation } from '@/hooks/use-translation';

type Role = {
    id: number;
    code: string;
    name_hi: string | null;
    name_en: string | null;
};

type User = {
    id: number;
    name: string;
    email: string;
    locale: string;
    is_active: boolean;
    must_change_password: boolean;
    created_at: string;
    can_delete: boolean;
    roles: Role[];
};

function roleLabel(role: Role, locale: string): string {
    return (
        (locale === 'hi' ? role.name_hi : role.name_en) ||
        role.name_hi ||
        role.name_en ||
        role.code
    );
}

export default function Index({ users }: { users: User[] }) {
    const { t } = useTranslation();
    const { locale } = usePage().props as { locale: string } & Record<
        string,
        unknown
    >;
    const { query, setQuery, values, setValue, clear, hasFilters } =
        useLocalFilters();

    const filtered = useMemo(() => {
        const q = query.toLowerCase().trim();

        return users.filter(
            (u) =>
                (!values.role ||
                    u.roles.some((role) => role.code === values.role)) &&
                matchesOption(u.is_active, values.status) &&
                (u.name.toLowerCase().includes(q) ||
                    u.email.toLowerCase().includes(q)),
        );
    }, [users, query, values]);

    const allRoles = users.flatMap((user) => user.roles);
    const roleOptions = distinctOptions(allRoles.map((role) => role.code)).map(
        ({ value }) => ({
            value,
            label: roleLabel(
                allRoles.find((role) => role.code === value)!,
                locale,
            ),
        }),
    );

    return (
        <>
            <Head title={t('Users')} />

            <h1 className="sr-only">{t('Users')}</h1>

            <SettingsListing
                title={t('Users')}
                description={t('Manage users in this organization')}
                actions={
                    <Button asChild size="sm">
                        <Link href={UserController.create.url()}>
                            <Plus className="mr-1.5 h-4 w-4" />
                            {t('New user')}
                        </Link>
                    </Button>
                }
                search={{
                    value: query,
                    onChange: setQuery,
                    placeholder: t('Search users…'),
                }}
                filters={[
                    <OptionFilterPill
                        key="role"
                        label={t('Role')}
                        options={roleOptions}
                        value={values.role}
                        onChange={(value) => setValue('role', value)}
                    />,
                    <OptionFilterPill
                        key="status"
                        label={t('Status')}
                        options={activeStatusOptions(t)}
                        value={values.status}
                        onChange={(value) => setValue('status', value)}
                    />,
                ]}
                hasFilters={hasFilters}
                onClearFilters={clear}
                resultCount={filtered.length}
                columns={[
                    { label: t('Name') },
                    { label: t('Email') },
                    { label: t('Roles') },
                    { label: t('Status') },
                ]}
                emptyText={
                    users.length === 0
                        ? t('No users yet.')
                        : t('No users match your search.')
                }
                rows={filtered}
                renderCells={(user) => (
                    <>
                        <ListingCell className="font-medium">
                            {user.name}
                            {user.must_change_password && (
                                <Badge
                                    variant="outline"
                                    className="ml-2 border-amber-200 bg-amber-50 text-xs text-amber-700 dark:border-amber-700 dark:bg-amber-900/20 dark:text-amber-400"
                                >
                                    {t('Password change required')}
                                </Badge>
                            )}
                        </ListingCell>
                        <ListingCell className="text-muted-foreground">
                            {user.email}
                        </ListingCell>
                        <ListingCell>
                            <div className="flex flex-wrap gap-1">
                                {user.roles.map((r) => (
                                    <Badge
                                        key={r.id}
                                        variant="secondary"
                                        className="text-xs"
                                    >
                                        {roleLabel(r, locale)}
                                    </Badge>
                                ))}
                            </div>
                        </ListingCell>
                        <ListingCell>
                            <ActiveBadge active={user.is_active} />
                        </ListingCell>
                        <SettingsRowActions
                            editUrl={UserController.edit.url(user.id)}
                            deleteForm={
                                user.can_delete
                                    ? UserController.destroy.form(user.id)
                                    : undefined
                            }
                        />
                    </>
                )}
            />
        </>
    );
}

Index.layout = {
    breadcrumbs: [
        {
            title: 'Users',
            href: UserController.index.url(),
        },
    ],
};
