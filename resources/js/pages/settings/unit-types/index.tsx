import { Head, Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useMemo } from 'react';
import UnitTypeController from '@/actions/App/Http/Controllers/Settings/UnitTypeController';
import { activeStatusOptions } from '@/components/data-table/filter-pill/filter-options';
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

type UnitType = {
    id: number;
    code: string;
    name: string;
    name_en: string | null;
    is_active: boolean;
    sort_order: number;
    units_count: number;
};

export default function Index({ unitTypes }: { unitTypes: UnitType[] }) {
    const { t } = useTranslation();
    const { query, setQuery, values, setValue, clear, hasFilters } =
        useLocalFilters();

    const filtered = useMemo(() => {
        const q = query.toLowerCase().trim();

        return unitTypes.filter(
            (u) =>
                matchesOption(u.is_active, values.status) &&
                (u.name.toLowerCase().includes(q) ||
                    (u.name_en ?? '').toLowerCase().includes(q) ||
                    u.code.toLowerCase().includes(q)),
        );
    }, [unitTypes, query, values]);

    return (
        <>
            <Head title={t('Unit Types')} />

            <h1 className="sr-only">{t('Unit Types')}</h1>

            <SettingsListing
                title={t('Unit Types')}
                description={t(
                    'Manage the types available when creating a unit',
                )}
                actions={
                    <Button asChild size="sm">
                        <Link href={UnitTypeController.create.url()}>
                            <Plus className="mr-1.5 h-4 w-4" />
                            {t('New unit type')}
                        </Link>
                    </Button>
                }
                search={{
                    value: query,
                    onChange: setQuery,
                    placeholder: t('Search unit types…'),
                }}
                filters={[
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
                    { label: t('Code') },
                    { label: t('Order') },
                    { label: t('Status') },
                    { label: t('Units') },
                ]}
                emptyText={
                    unitTypes.length === 0
                        ? t('No unit types yet.')
                        : t('No unit types match your search.')
                }
                rows={filtered}
                renderCells={(unitType) => (
                    <>
                        <ListingCell className="font-medium">
                            {unitType.name}
                            {unitType.name_en && (
                                <span className="ml-1.5 text-xs text-muted-foreground">
                                    ({unitType.name_en})
                                </span>
                            )}
                        </ListingCell>
                        <ListingCell>
                            <Badge variant="outline" className="font-mono">
                                {unitType.code}
                            </Badge>
                        </ListingCell>
                        <ListingCell className="text-muted-foreground">
                            {unitType.sort_order}
                        </ListingCell>
                        <ListingCell>
                            <ActiveBadge active={unitType.is_active} />
                        </ListingCell>
                        <ListingCell className="text-muted-foreground">
                            {unitType.units_count}
                        </ListingCell>
                        <SettingsRowActions
                            editUrl={UnitTypeController.edit.url(unitType.id)}
                            deleteForm={UnitTypeController.destroy.form(
                                unitType.id,
                            )}
                            deleteBlockedReason={
                                unitType.units_count > 0
                                    ? t('In use — cannot delete')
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
            title: 'Unit Types',
            href: UnitTypeController.index.url(),
        },
    ],
};
