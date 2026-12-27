import { Head, Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useMemo } from 'react';
import NisMasterController from '@/actions/App/Http/Controllers/Settings/NisMasterController';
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

            <SettingsListing
                title={t('NIS Masters')}
                description={t('Manage coach master references')}
                actions={
                    <Button asChild size="sm">
                        <Link href={NisMasterController.index.url()}>
                            <Plus className="mr-1.5 h-4 w-4" />
                            {t('New master')}
                        </Link>
                    </Button>
                }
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
                resultCount={filtered.length}
                columns={[
                    { label: t('Kind') },
                    { label: t('Code') },
                    { label: t('Name') },
                    { label: t('Short') },
                    { label: t('Order') },
                    { label: t('Status') },
                ]}
                emptyText={
                    masters.length === 0
                        ? t('No NIS masters yet.')
                        : t('No masters match your filters.')
                }
                rows={filtered}
                renderCells={(master) => (
                    <>
                        <ListingCell>
                            <Badge variant="outline">{master.kind}</Badge>
                        </ListingCell>
                        <ListingCell className="font-mono text-xs">
                            {master.code}
                        </ListingCell>
                        <ListingCell className="font-medium">
                            {master.name}
                        </ListingCell>
                        <ListingCell>{master.short_name ?? '—'}</ListingCell>
                        <ListingCell>{master.sort_order}</ListingCell>
                        <ListingCell>
                            <ActiveBadge active={master.is_active} />
                        </ListingCell>
                        <SettingsRowActions
                            editUrl={NisMasterController.index.url()}
                            deleteForm={NisMasterController.index.form()}
                        />
                    </>
                )}
            />
        </>
    );
}

Index.layout = {
    breadcrumbs: [
        { title: 'NIS Masters', href: NisMasterController.index.url() },
    ],
};
