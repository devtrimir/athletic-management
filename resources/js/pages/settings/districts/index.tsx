import { Form, Head, Link } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import DistrictController from '@/actions/App/Http/Controllers/Settings/DistrictController';
import {
    OptionFilterPill,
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

type District = {
    id: number;
    name: string;
    state: string;
    code: string;
};

export default function Index({ districts }: { districts: District[] }) {
    const { t } = useTranslation();
    const { query, setQuery, values, setValue, clear, hasFilters } =
        useLocalFilters();

    const filtered = useMemo(() => {
        const q = query.toLowerCase().trim();

        return districts.filter((d) => {
            const matchesQuery =
                !q ||
                d.name.toLowerCase().includes(q) ||
                d.code.toLowerCase().includes(q);

            return matchesQuery && matchesOption(d.state, values.state);
        });
    }, [districts, query, values]);

    return (
        <>
            <Head title="Districts" />

            <h1 className="sr-only">Districts</h1>

            <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                    <Heading
                        variant="small"
                        title={t('Districts')}
                        description={t('Manage reference districts')}
                    />
                    <Button asChild size="sm">
                        <Link href={DistrictController.create.url()}>
                            <Plus className="mr-1.5 h-4 w-4" />
                            {t('New district')}
                        </Link>
                    </Button>
                </div>

                <ListingFilterBar
                    search={{
                        value: query,
                        onChange: setQuery,
                        placeholder: t('Search districts…'),
                    }}
                    filters={[
                        <OptionFilterPill
                            key="state"
                            label={t('State')}
                            options={distinctOptions(
                                districts.map((district) => district.state),
                            )}
                            value={values.state}
                            onChange={(value) => setValue('state', value)}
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
                                <TableHead>{t('State')}</TableHead>
                                <TableHead>{t('Code')}</TableHead>
                                <TableHead className="w-0 text-right">
                                    {t('Actions')}
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filtered.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={4}
                                        className="py-12 text-center text-muted-foreground"
                                    >
                                        {districts.length === 0
                                            ? t('No districts yet.')
                                            : t(
                                                  'No districts match your filters.',
                                              )}
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filtered.map((district) => (
                                    <TableRow key={district.id}>
                                        <TableCell className="font-medium">
                                            {district.name}
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">
                                            {district.state}
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant="outline"
                                                className="font-mono"
                                            >
                                                {district.code}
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
                                                        href={DistrictController.edit.url(
                                                            district.id,
                                                        )}
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </Link>
                                                </Button>
                                                <Form
                                                    {...DistrictController.destroy.form(
                                                        district.id,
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
        {
            title: 'Districts',
            href: DistrictController.index.url(),
        },
    ],
};
