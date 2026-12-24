import { Form, Head, Link } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import NisMasterController from '@/actions/App/Http/Controllers/Settings/NisMasterController';
import {
    OptionFilterPill,
    activeStatusOptions,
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

type NisMaster = {
    id: number;
    kind: string;
    code: string;
    name: string;
    short_name: string | null;
    sort_order: number;
    is_active: boolean;
};

const KIND_OPTIONS = ['nis', 'tier', 'level', 'rank', 'designation'] as const;

export default function Index({ masters }: { masters: NisMaster[] }) {
    const { t } = useTranslation();
    const { query, setQuery, values, setValue, clear, hasFilters } =
        useLocalFilters();

    const filtered = useMemo(() => {
        const q = query.toLowerCase().trim();

        return masters.filter((master) => {
            const matchesQuery =
                !q ||
                [master.code, master.name, master.short_name ?? ''].some(
                    (value) => value.toLowerCase().includes(q),
                );

            return (
                matchesQuery &&
                matchesOption(master.kind, values.kind) &&
                matchesOption(master.is_active, values.status)
            );
        });
    }, [masters, query, values]);

    return (
        <>
            <Head title={t('NIS Masters')} />
            <h1 className="sr-only">{t('NIS Masters')}</h1>

            <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                    <Heading
                        variant="small"
                        title={t('NIS Masters')}
                        description={t('Manage coach master references')}
                    />
                    <Button asChild size="sm">
                        <Link href={NisMasterController.index.url()}>
                            <Plus className="mr-1.5 h-4 w-4" />
                            {t('New master')}
                        </Link>
                    </Button>
                </div>

                <ListingFilterBar
                    search={{
                        value: query,
                        onChange: setQuery,
                        placeholder: t('Search masters…'),
                    }}
                    filters={[
                        <OptionFilterPill
                            key="kind"
                            label={t('Kind')}
                            options={KIND_OPTIONS.map((kind) => ({
                                value: kind,
                                label: kind,
                            }))}
                            value={values.kind}
                            onChange={(value) => setValue('kind', value)}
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
                                <TableHead>{t('Kind')}</TableHead>
                                <TableHead>{t('Code')}</TableHead>
                                <TableHead>{t('Name')}</TableHead>
                                <TableHead>{t('Short')}</TableHead>
                                <TableHead>{t('Order')}</TableHead>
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
                                        colSpan={7}
                                        className="py-12 text-center text-muted-foreground"
                                    >
                                        {masters.length === 0
                                            ? t('No NIS masters yet.')
                                            : t(
                                                  'No masters match your filters.',
                                              )}
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filtered.map((master) => (
                                    <TableRow key={master.id}>
                                        <TableCell>
                                            <Badge variant="outline">
                                                {master.kind}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="font-mono text-xs">
                                            {master.code}
                                        </TableCell>
                                        <TableCell className="font-medium">
                                            {master.name}
                                        </TableCell>
                                        <TableCell>
                                            {master.short_name ?? '—'}
                                        </TableCell>
                                        <TableCell>
                                            {master.sort_order}
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant={
                                                    master.is_active
                                                        ? 'default'
                                                        : 'secondary'
                                                }
                                            >
                                                {master.is_active
                                                    ? t('Active')
                                                    : t('Inactive')}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="w-0">
                                            <div className="flex items-center justify-end gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    title={t('Edit')}
                                                    asChild
                                                >
                                                    <Link
                                                        href={NisMasterController.index.url()}
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </Link>
                                                </Button>
                                                <Form
                                                    {...NisMasterController.index.form()}
                                                >
                                                    {() => (
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            title={t('Delete')}
                                                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    )}
                                                </Form>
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
        { title: 'NIS Masters', href: NisMasterController.index.url() },
    ],
};
