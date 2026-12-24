import { Form, Head, Link } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import UnitController from '@/actions/App/Http/Controllers/Settings/UnitController';
import {
    OptionFilterPill,
    namedOptions,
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
};

type UnitType = {
    id: number;
    name: string;
    name_en: string | null;
};

type Unit = {
    id: number;
    name: string;
    unit_type: UnitType;
    commandant: string | null;
    district: District | null;
};

/** One option per record, however many units share it. */
function uniqueOptions(records: { id: number; name: string }[]) {
    const byId = new Map(records.map((record) => [record.id, record]));

    return namedOptions(
        [...byId.values()].sort((a, b) => a.name.localeCompare(b.name)),
    );
}

export default function Index({ units }: { units: Unit[] }) {
    const { t } = useTranslation();
    const { query, setQuery, values, setValue, clear, hasFilters } =
        useLocalFilters();

    const filtered = useMemo(() => {
        const q = query.toLowerCase().trim();

        return units.filter((u) => {
            const matchesQuery =
                !q ||
                u.name.toLowerCase().includes(q) ||
                (u.commandant ?? '').toLowerCase().includes(q) ||
                (u.district?.name ?? '').toLowerCase().includes(q);

            return (
                matchesQuery &&
                matchesOption(u.unit_type.id, values.type) &&
                matchesOption(u.district?.id, values.district)
            );
        });
    }, [units, query, values]);

    const unitTypeOptions = uniqueOptions(
        units.map(({ unit_type }) => ({
            id: unit_type.id,
            name: unit_type.name_en ?? unit_type.name,
        })),
    );
    const districtOptions = uniqueOptions(
        units.flatMap(({ district }) => district ?? []),
    );

    return (
        <>
            <Head title="Units" />

            <h1 className="sr-only">Units</h1>

            <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                    <Heading
                        variant="small"
                        title={t('Units')}
                        description={t('Manage reference police units')}
                    />
                    <Button asChild size="sm">
                        <Link href={UnitController.create.url()}>
                            <Plus className="mr-1.5 h-4 w-4" />
                            {t('New unit')}
                        </Link>
                    </Button>
                </div>

                <ListingFilterBar
                    search={{
                        value: query,
                        onChange: setQuery,
                        placeholder: t('Search units…'),
                    }}
                    filters={[
                        <OptionFilterPill
                            key="type"
                            label={t('Unit type')}
                            options={unitTypeOptions}
                            value={values.type}
                            onChange={(value) => setValue('type', value)}
                        />,
                        <OptionFilterPill
                            key="district"
                            label={t('District')}
                            options={districtOptions}
                            value={values.district}
                            onChange={(value) => setValue('district', value)}
                            searchPlaceholder={t('Search districts…')}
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
                                <TableHead>{t('Type')}</TableHead>
                                <TableHead>{t('Commandant')}</TableHead>
                                <TableHead>{t('District')}</TableHead>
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
                                        {units.length === 0
                                            ? t('No units yet.')
                                            : t('No units match your filters.')}
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filtered.map((unit) => (
                                    <TableRow key={unit.id}>
                                        <TableCell className="font-medium">
                                            {unit.name}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="secondary">
                                                {unit.unit_type.name_en ??
                                                    unit.unit_type.name}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">
                                            {unit.commandant ?? (
                                                <span className="text-border select-none">
                                                    —
                                                </span>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">
                                            {unit.district?.name ?? (
                                                <span className="text-border select-none">
                                                    —
                                                </span>
                                            )}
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
                                                        href={UnitController.edit.url(
                                                            unit.id,
                                                        )}
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </Link>
                                                </Button>
                                                <Form
                                                    {...UnitController.destroy.form(
                                                        unit.id,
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
            title: 'Units',
            href: UnitController.index.url(),
        },
    ],
};
