import { Form, Head, Link, usePage } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import UserController from '@/actions/App/Http/Controllers/Settings/UserController';
import {
    OptionFilterPill,
    activeStatusOptions,
    distinctOptions,
} from '@/components/data-table/filter-pill';
import { ListingFilterBar } from '@/components/data-table/listing-layout';
import Heading from '@/components/heading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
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

            <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                    <Heading
                        variant="small"
                        title={t('Users')}
                        description={t('Manage users in this organization')}
                    />
                    <Button asChild size="sm">
                        <Link href={UserController.create.url()}>
                            <Plus className="mr-1.5 h-4 w-4" />
                            {t('New user')}
                        </Link>
                    </Button>
                </div>

                <ListingFilterBar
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
                />

                <div className="overflow-hidden rounded-xl border">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted/50 hover:bg-muted/50">
                                <TableHead>{t('Name')}</TableHead>
                                <TableHead>{t('Email')}</TableHead>
                                <TableHead>{t('Roles')}</TableHead>
                                <TableHead>{t('Status')}</TableHead>
                                <TableHead className="w-0 text-right">
                                    {t('Actions')}
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filtered.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={5}
                                        className="py-12 text-center text-muted-foreground"
                                    >
                                        {users.length === 0
                                            ? t('No users yet.')
                                            : t('No users match your search.')}
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filtered.map((user) => (
                                    <TableRow key={user.id}>
                                        <TableCell className="font-medium">
                                            {user.name}
                                            {user.must_change_password && (
                                                <Badge
                                                    variant="outline"
                                                    className="ml-2 border-amber-200 bg-amber-50 text-xs text-amber-700 dark:border-amber-700 dark:bg-amber-900/20 dark:text-amber-400"
                                                >
                                                    {t(
                                                        'Password change required',
                                                    )}
                                                </Badge>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">
                                            {user.email}
                                        </TableCell>
                                        <TableCell>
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
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant="outline"
                                                className={
                                                    user.is_active
                                                        ? 'border-green-300 bg-green-50 text-green-700 dark:border-green-700 dark:bg-green-900/20 dark:text-green-400'
                                                        : 'border-red-300 bg-red-50 text-red-700 dark:border-red-700 dark:bg-red-900/20 dark:text-red-400'
                                                }
                                            >
                                                {user.is_active
                                                    ? t('Active')
                                                    : t('Inactive')}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center justify-end gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    title={t('Edit')}
                                                    asChild
                                                >
                                                    <Link
                                                        href={UserController.edit.url(
                                                            user.id,
                                                        )}
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </Link>
                                                </Button>
                                                {user.can_delete ? (
                                                    <Form
                                                        {...UserController.destroy.form(
                                                            user.id,
                                                        )}
                                                    >
                                                        {({ processing }) => (
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                title={t(
                                                                    'Delete',
                                                                )}
                                                                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                                disabled={
                                                                    processing
                                                                }
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        )}
                                                    </Form>
                                                ) : null}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>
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
