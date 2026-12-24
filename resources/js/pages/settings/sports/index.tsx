import { Head, Link } from '@inertiajs/react';
import { Eye, Plus } from 'lucide-react';
import { useMemo } from 'react';
import SportController from '@/actions/App/Http/Controllers/Settings/SportController';
import {
    OptionFilterPill,
    activeStatusOptions,
} from '@/components/data-table/filter-pill';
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

const CATEGORY_VARIANTS: Record<string, string> = {
    INDIVIDUAL:
        'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
    TEAM: 'bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-300',
    COMBAT: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
    WATER: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-300',
};

type Sport = {
    id: number;
    name: string;
    name_en: string | null;
    code: string | null;
    category: string;
    slug: string;
    description: string | null;
    is_active: boolean;
    sort_order: number;
    sport_events_count: number;
    event_variants_count: number;
};

const CATEGORIES = ['INDIVIDUAL', 'TEAM', 'COMBAT', 'WATER'] as const;

export default function Index({ sports }: { sports: Sport[] }) {
    const { t } = useTranslation();
    const { query, setQuery, values, setValue, clear, hasFilters } =
        useLocalFilters();

    const filtered = useMemo(() => {
        const q = query.toLowerCase().trim();

        return sports.filter((s) => {
            const matchesQuery =
                !q ||
                s.name.toLowerCase().includes(q) ||
                (s.name_en ?? '').toLowerCase().includes(q) ||
                s.slug.toLowerCase().includes(q) ||
                (s.code?.toLowerCase().includes(q) ?? false) ||
                (s.description?.toLowerCase().includes(q) ?? false);

            return (
                matchesQuery &&
                matchesOption(s.category, values.category) &&
                matchesOption(s.is_active, values.status)
            );
        });
    }, [sports, query, values]);

    return (
        <>
            <Head title={t('Sports')} />

            <h1 className="sr-only">{t('Sports')}</h1>

            <SettingsListing
                title={t('Sports')}
                description={t('Manage reference sports disciplines')}
                actions={
                    <Button asChild size="sm">
                        <Link href={SportController.create.url()}>
                            <Plus className="mr-1.5 h-4 w-4" />
                            {t('New sport')}
                        </Link>
                    </Button>
                }
                search={{
                    value: query,
                    onChange: setQuery,
                    placeholder: t('Search sports…'),
                }}
                filters={[
                    <OptionFilterPill
                        key="category"
                        label={t('Category')}
                        options={CATEGORIES.map((category) => ({
                            value: category,
                            label: t(category),
                        }))}
                        value={values.category}
                        onChange={(value) => setValue('category', value)}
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
                    { label: t('Name') },
                    { label: t('Code') },
                    { label: t('Category') },
                    { label: t('Events') },
                    { label: t('Variants') },
                    { label: t('Status') },
                ]}
                emptyText={
                    sports.length === 0
                        ? t('No sports yet.')
                        : t('No sports match your filters.')
                }
                rows={filtered}
                renderCells={(sport) => (
                    <>
                        <ListingCell>
                            <div className="space-y-1">
                                <div className="font-medium">{sport.name}</div>
                                {sport.description && (
                                    <div className="line-clamp-2 max-w-md text-xs text-muted-foreground">
                                        {sport.description}
                                    </div>
                                )}
                            </div>
                        </ListingCell>
                        <ListingCell>
                            {sport.code ? (
                                <Badge variant="outline" className="font-mono">
                                    {sport.code}
                                </Badge>
                            ) : (
                                <span className="text-muted-foreground">-</span>
                            )}
                        </ListingCell>
                        <ListingCell>
                            <Badge
                                variant="outline"
                                className={
                                    CATEGORY_VARIANTS[sport.category] ?? ''
                                }
                            >
                                {t(sport.category)}
                            </Badge>
                        </ListingCell>
                        <ListingCell className="tabular-nums">
                            {sport.sport_events_count}
                        </ListingCell>
                        <ListingCell className="tabular-nums">
                            {sport.event_variants_count}
                        </ListingCell>
                        <ListingCell>
                            <ActiveBadge active={sport.is_active} />
                        </ListingCell>
                        <SettingsRowActions
                            editUrl={SportController.edit.url(sport.id)}
                            deleteForm={SportController.destroy.form(sport.id)}
                        >
                            <Button
                                variant="ghost"
                                size="icon"
                                className="size-7"
                                title={t('View')}
                                asChild
                            >
                                <Link href={SportController.show.url(sport.id)}>
                                    <Eye className="size-3.5" />
                                </Link>
                            </Button>
                        </SettingsRowActions>
                    </>
                )}
            />
        </>
    );
}

Index.layout = {
    breadcrumbs: [
        {
            title: 'Sports',
            href: SportController.index.url(),
        },
    ],
};
