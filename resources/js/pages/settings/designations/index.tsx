import { Form, Head, Link } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import DesignationController from '@/actions/App/Http/Controllers/Settings/DesignationController';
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

type Rank = { code: string; name: string };
type Designation = {
    id: number;
    code: string;
    name: string;
    short_name: string | null;
    designation_order: number;
    mapped_rank_code: string | null;
    designation_type: string | null;
    is_active: boolean;
    rank?: Rank | null;
};

export default function Index({
    designations,
}: {
    designations: Designation[];
}) {
    const { t } = useTranslation();
    const { query, setQuery, values, setValue, clear, hasFilters } =
        useLocalFilters();

    const filtered = useMemo(() => {
        const q = query.toLowerCase().trim();

        return designations.filter(
            (designation) =>
                matchesOption(designation.designation_type, values.type) &&
                matchesOption(designation.mapped_rank_code, values.rank) &&
                matchesOption(designation.is_active, values.status) &&
                [
                    designation.code,
                    designation.name,
                    designation.short_name ?? '',
                    designation.designation_type ?? '',
                    designation.rank?.name ?? '',
                ].some((v) => v.toLowerCase().includes(q)),
        );
    }, [designations, query, values]);

    const rankOptions = distinctOptions(
        designations.map((designation) => designation.mapped_rank_code),
    ).map(({ value }) => ({
        value,
        label:
            designations.find((row) => row.rank?.code === value)?.rank?.name ??
            value,
    }));

    return (
        <>
            <Head title={t('Designations')} />
            <h1 className="sr-only">{t('Designations')}</h1>
            <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                    <Heading
                        variant="small"
                        title={t('Designations')}
                        description={t('Manage designation reference records')}
                    />
                    <Button asChild size="sm">
                        <Link href={DesignationController.create.url()}>
                            <Plus className="mr-1.5 h-4 w-4" />
                            {t('New designation')}
                        </Link>
                    </Button>
                </div>
                <ListingFilterBar
                    search={{
                        value: query,
                        onChange: setQuery,
                        placeholder: t('Search designations…'),
                    }}
                    filters={[
                        <OptionFilterPill
                            key="type"
                            label={t('Type')}
                            options={distinctOptions(
                                designations.map((row) => row.designation_type),
                            )}
                            value={values.type}
                            onChange={(value) => setValue('type', value)}
                        />,
                        <OptionFilterPill
                            key="rank"
                            label={t('Rank')}
                            options={rankOptions}
                            value={values.rank}
                            onChange={(value) => setValue('rank', value)}
                            searchPlaceholder={t('Search ranks…')}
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
                                <TableHead>{t('Code')}</TableHead>
                                <TableHead>{t('Name')}</TableHead>
                                <TableHead>{t('Rank')}</TableHead>
                                <TableHead>{t('Order')}</TableHead>
                                <TableHead>{t('Type')}</TableHead>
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
                                        {designations.length === 0
                                            ? t('No designations yet.')
                                            : t(
                                                  'No designations match your search.',
                                              )}
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filtered.map((designation) => (
                                    <TableRow key={designation.id}>
                                        <TableCell className="font-mono text-xs">
                                            {designation.code}
                                        </TableCell>
                                        <TableCell>
                                            <div className="font-medium">
                                                {designation.name}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            {designation.rank?.name ??
                                                designation.mapped_rank_code ??
                                                '—'}
                                        </TableCell>
                                        <TableCell>
                                            {designation.designation_order}
                                        </TableCell>
                                        <TableCell>
                                            {designation.designation_type ??
                                                '—'}
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant={
                                                    designation.is_active
                                                        ? 'default'
                                                        : 'secondary'
                                                }
                                            >
                                                {designation.is_active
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
                                                        href={DesignationController.edit.url(
                                                            designation.id,
                                                        )}
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </Link>
                                                </Button>
                                                <Form
                                                    {...DesignationController.destroy.form(
                                                        designation.id,
                                                    )}
                                                >
                                                    {({ processing }) => (
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            title={t('Delete')}
                                                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                            disabled={
                                                                processing
                                                            }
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
        { title: 'Designations', href: DesignationController.index.url() },
    ],
};
