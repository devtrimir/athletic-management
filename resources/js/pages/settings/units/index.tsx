import { Head, Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useMemo } from 'react';
import UnitController from '@/actions/App/Http/Controllers/Settings/UnitController';
import { namedOptions } from '@/components/data-table/filter-pill/filter-options';
import { OptionFilterPill } from '@/components/data-table/filter-pill/option-filter-pill';
import { ListingCell } from '@/components/data-table/table-primitives';
import {
    SettingsListing,
    SettingsRowActions,
} from '@/components/settings/settings-listing';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
            <Head title={t('Units')} />

            <h1 className="sr-only">{t('Units')}</h1>

            <SettingsListing
                title={t('Units')}
                description={t('Manage reference police units')}
                actions={
                    <Button asChild size="sm">
                        <Link href={UnitController.create.url()}>
                            <Plus className="mr-1.5 h-4 w-4" />
                            {t('New unit')}
                        </Link>
                    </Button>
                }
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
                resultCount={filtered.length}
                columns={[
                    { label: t('Name') },
                    { label: t('Type') },
                    { label: t('Commandant') },
                    { label: t('District') },
                ]}
                emptyText={
                    units.length === 0
                        ? t('No units yet.')
                        : t('No units match your filters.')
                }
                rows={filtered}
                renderCells={(unit) => (
                    <>
                        <ListingCell className="font-medium">
                            {unit.name}
                        </ListingCell>
                        <ListingCell>
                            <Badge variant="secondary">
                                {unit.unit_type.name_en ?? unit.unit_type.name}
                            </Badge>
                        </ListingCell>
                        <ListingCell className="text-muted-foreground">
                            {unit.commandant ?? (
                                <span className="text-border select-none">
                                    —
                                </span>
                            )}
                        </ListingCell>
                        <ListingCell className="text-muted-foreground">
                            {unit.district?.name ?? (
                                <span className="text-border select-none">
                                    —
                                </span>
                            )}
                        </ListingCell>
                        <SettingsRowActions
                            editUrl={UnitController.edit.url(unit.id)}
                            deleteForm={UnitController.destroy.form(unit.id)}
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
            title: 'Units',
            href: UnitController.index.url(),
        },
    ],
};
