import { Head, Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useMemo } from 'react';
import SportSessionController from '@/actions/App/Http/Controllers/Settings/SportSessionController';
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

type SportSession = {
    id: number;
    name: string;
    start_year: number;
    end_year: number;
    is_current: boolean;
};

export default function Index({ sessions }: { sessions: SportSession[] }) {
    const { t } = useTranslation();
    const { query, setQuery, values, setValue, clear, hasFilters } =
        useLocalFilters();

    const filtered = useMemo(() => {
        const q = query.toLowerCase().trim();

        return sessions.filter((s) => {
            const matchesQuery = !q || s.name.toLowerCase().includes(q);

            return matchesQuery && matchesOption(s.is_current, values.status);
        });
    }, [sessions, query, values]);

    return (
        <>
            <Head title={t('Sport sessions')} />

            <h1 className="sr-only">{t('Sport sessions')}</h1>

            <SettingsListing
                title={t('Sport sessions')}
                description={t('Manage reference sport session years')}
                actions={
                    <Button asChild size="sm">
                        <Link href={SportSessionController.create.url()}>
                            <Plus className="mr-1.5 h-4 w-4" />
                            {t('New session')}
                        </Link>
                    </Button>
                }
                search={{
                    value: query,
                    onChange: setQuery,
                    placeholder: t('Search sessions…'),
                }}
                filters={[
                    <OptionFilterPill
                        key="status"
                        label={t('Status')}
                        options={[
                            { value: 'true', label: t('Current') },
                            { value: 'false', label: t('Past') },
                        ]}
                        value={values.status}
                        onChange={(value) => setValue('status', value)}
                    />,
                ]}
                hasFilters={hasFilters}
                onClearFilters={clear}
                resultCount={filtered.length}
                columns={[
                    { label: t('Name') },
                    { label: t('Years') },
                    { label: t('Status') },
                ]}
                emptyText={
                    sessions.length === 0
                        ? t('No sessions yet.')
                        : t('No sessions match your filters.')
                }
                rows={filtered}
                renderCells={(session) => (
                    <>
                        <ListingCell className="font-medium">
                            {session.name}
                        </ListingCell>
                        <ListingCell className="text-muted-foreground tabular-nums">
                            {session.start_year}–{session.end_year}
                        </ListingCell>
                        <ListingCell>
                            {session.is_current ? (
                                <Badge
                                    variant="default"
                                    className="bg-emerald-600 hover:bg-emerald-700"
                                >
                                    {t('Current')}
                                </Badge>
                            ) : (
                                <Badge variant="outline">{t('Past')}</Badge>
                            )}
                        </ListingCell>
                        <SettingsRowActions
                            editUrl={SportSessionController.edit.url(
                                session.id,
                            )}
                            deleteForm={SportSessionController.destroy.form(
                                session.id,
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
            title: 'Sport sessions',
            href: SportSessionController.index.url(),
        },
    ],
};
