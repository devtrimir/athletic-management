import { Head, Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useMemo } from 'react';
import RankController from '@/actions/App/Http/Controllers/Settings/RankController';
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

type Rank = {
    id: number;
    code: string;
    name: string;
    short_name: string | null;
    rank_order: number;
    cadre_type: string | null;
    is_gazetted: boolean;
    aliases: string[] | null;
    is_active: boolean;
};

export default function Index({ ranks }: { ranks: Rank[] }) {
    const { t } = useTranslation();
    const { query, setQuery, values, setValue, clear, hasFilters } =
        useLocalFilters();

    const filtered = useMemo(() => {
        const q = query.toLowerCase().trim();

        return ranks.filter((rank) => {
            if (
                !matchesOption(rank.cadre_type, values.cadre) ||
                !matchesOption(rank.is_active, values.status)
            ) {
                return false;
            }

            return [
                rank.code,
                rank.name,
                rank.short_name ?? '',
                rank.cadre_type ?? '',
            ].some((value) => value.toLowerCase().includes(q));
        });
    }, [ranks, query, values]);

    return (
        <>
            <Head title={t('Ranks')} />

            <h1 className="sr-only">{t('Ranks')}</h1>

            <SettingsListing
                title={t('Ranks')}
                description={t('Manage reference ranks')}
                actions={
                    <Button asChild size="sm">
                        <Link href={RankController.create.url()}>
                            <Plus className="mr-1.5 h-4 w-4" />
                            {t('New rank')}
                        </Link>
                    </Button>
                }
                search={{
                    value: query,
                    onChange: setQuery,
                    placeholder: t('Search ranks…'),
                }}
                filters={[
                    <OptionFilterPill
                        key="cadre"
                        label={t('Cadre')}
                        options={distinctOptions(
                            ranks.map((rank) => rank.cadre_type),
                        )}
                        value={values.cadre}
                        onChange={(value) => setValue('cadre', value)}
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
                    { label: t('Code') },
                    { label: t('Name') },
                    { label: t('Short name') },
                    { label: t('Order') },
                    { label: t('Cadre') },
                    { label: t('Status') },
                ]}
                emptyText={
                    ranks.length === 0
                        ? t('No ranks yet.')
                        : t('No ranks match your search.')
                }
                rows={filtered}
                renderCells={(rank) => (
                    <>
                        <ListingCell className="font-mono text-xs">
                            {rank.code}
                        </ListingCell>
                        <ListingCell>
                            <div className="font-medium">{rank.name}</div>
                        </ListingCell>
                        <ListingCell>{rank.short_name ?? '—'}</ListingCell>
                        <ListingCell>{rank.rank_order}</ListingCell>
                        <ListingCell>{rank.cadre_type ?? '—'}</ListingCell>
                        <ListingCell>
                            <ActiveBadge active={rank.is_active} />
                            {rank.is_gazetted && (
                                <Badge variant="outline" className="ml-2">
                                    {t('Gazetted')}
                                </Badge>
                            )}
                        </ListingCell>
                        <SettingsRowActions
                            editUrl={RankController.edit.url(rank.id)}
                            deleteForm={RankController.destroy.form(rank.id)}
                        />
                    </>
                )}
            />
        </>
    );
}

Index.layout = {
    breadcrumbs: [{ title: 'Ranks', href: RankController.index.url() }],
};
