import { Head, Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useMemo } from 'react';
import DistrictController from '@/actions/App/Http/Controllers/Settings/DistrictController';
import { distinctOptions } from '@/components/data-table/filter-pill/filter-options';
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
            <Head title={t('Districts')} />

            <h1 className="sr-only">{t('Districts')}</h1>

            <SettingsListing
                title={t('Districts')}
                description={t('Manage reference districts')}
                actions={
                    <Button asChild size="sm">
                        <Link href={DistrictController.create.url()}>
                            <Plus className="mr-1.5 h-4 w-4" />
                            {t('New district')}
                        </Link>
                    </Button>
                }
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
                resultCount={filtered.length}
                columns={[
                    { label: t('Name') },
                    { label: t('State') },
                    { label: t('Code') },
                ]}
                emptyText={
                    districts.length === 0
                        ? t('No districts yet.')
                        : t('No districts match your filters.')
                }
                rows={filtered}
                renderCells={(district) => (
                    <>
                        <ListingCell className="font-medium">
                            {district.name}
                        </ListingCell>
                        <ListingCell className="text-muted-foreground">
                            {district.state}
                        </ListingCell>
                        <ListingCell>
                            <Badge variant="outline" className="font-mono">
                                {district.code}
                            </Badge>
                        </ListingCell>
                        <SettingsRowActions
                            editUrl={DistrictController.edit.url(district.id)}
                            deleteForm={DistrictController.destroy.form(
                                district.id,
                            )}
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
            title: 'Districts',
            href: DistrictController.index.url(),
        },
    ],
};
