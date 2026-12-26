import { Head, Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useMemo } from 'react';
import TournamentTierController from '@/actions/App/Http/Controllers/Settings/TournamentTierController';
import { ListingCell } from '@/components/data-table/table-primitives';
import {
    SettingsListing,
    SettingsRowActions,
} from '@/components/settings/settings-listing';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useLocalFilters } from '@/hooks/use-listing-filters';
import { useTranslation } from '@/hooks/use-translation';

type Tier = {
    id: number;
    code: string;
    label_hi: string;
    label_en: string;
    weight: number;
};

export default function Index({ tiers }: { tiers: Tier[] }) {
    const { t } = useTranslation();
    const { query, setQuery, clear, hasFilters } = useLocalFilters();

    const filtered = useMemo(() => {
        const q = query.toLowerCase().trim();

        return !q
            ? tiers
            : tiers.filter(
                  (t) =>
                      t.code.toLowerCase().includes(q) ||
                      t.label_hi.toLowerCase().includes(q) ||
                      t.label_en.toLowerCase().includes(q),
              );
    }, [tiers, query]);

    return (
        <>
            <Head title={t('Tournament Tiers')} />

            <h1 className="sr-only">{t('Tournament Tiers')}</h1>

            <SettingsListing
                title={t('Tournament Tiers')}
                description={t('Manage reference tournament tiers')}
                actions={
                    <Button asChild size="sm">
                        <Link href={TournamentTierController.create.url()}>
                            <Plus className="mr-1.5 h-4 w-4" />
                            {t('New tier')}
                        </Link>
                    </Button>
                }
                search={{
                    value: query,
                    onChange: setQuery,
                    placeholder: t('Search tiers…'),
                }}
                hasFilters={hasFilters}
                onClearFilters={clear}
                resultCount={filtered.length}
                columns={[
                    { label: t('Code') },
                    { label: t('Label (Hindi)') },
                    { label: t('Label (English)') },
                    { label: t('Weight') },
                ]}
                emptyText={
                    tiers.length === 0
                        ? t('No tournament tiers yet.')
                        : t('No tiers match your search.')
                }
                rows={filtered}
                renderCells={(tier) => (
                    <>
                        <ListingCell>
                            <Badge variant="outline" className="font-mono">
                                {tier.code}
                            </Badge>
                        </ListingCell>
                        <ListingCell className="font-medium">
                            {tier.label_hi}
                        </ListingCell>
                        <ListingCell>{tier.label_en}</ListingCell>
                        <ListingCell className="text-muted-foreground tabular-nums">
                            {tier.weight}
                        </ListingCell>
                        <SettingsRowActions
                            editUrl={TournamentTierController.edit.url(tier.id)}
                            deleteForm={TournamentTierController.destroy.form(
                                tier.id,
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
            title: 'Tournament Tiers',
            href: TournamentTierController.index.url(),
        },
    ],
};
