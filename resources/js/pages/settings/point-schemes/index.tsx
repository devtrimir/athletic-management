import { Form, Head, Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import PointSchemeController from '@/actions/App/Http/Controllers/Settings/PointSchemeController';
import { ListingCell } from '@/components/data-table/table-primitives';
import { SettingsListing } from '@/components/settings/settings-listing';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';

type Scheme = {
    id: number;
    version_number: number;
    name: string;
    status: 'draft' | 'active' | 'retired';
    effective_from: string | null;
    published_at: string | null;
    results_scored: number;
};

export function StatusBadge({ status }: { status: Scheme['status'] }) {
    const { t } = useTranslation();

    if (status === 'draft') {
        return <Badge variant="secondary">{t('Draft')}</Badge>;
    }

    return <Badge>{t('Published')}</Badge>;
}

export default function Index({ schemes }: { schemes: Scheme[] }) {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('Points versions')} />

            <h1 className="sr-only">{t('Points versions')}</h1>

            <SettingsListing
                title={t('Points versions')}
                description={t(
                    'Each version is a full points table. A published version is locked; start a new draft to change points.',
                )}
                actions={
                    <Form {...PointSchemeController.store.form()}>
                        {({ processing }) => (
                            <Button size="sm" disabled={processing}>
                                <Plus className="mr-1.5 h-4 w-4" />
                                {t('New draft from latest')}
                            </Button>
                        )}
                    </Form>
                }
                columns={[
                    { label: t('Version'), width: '12%' },
                    { label: t('Name') },
                    { label: t('Status'), width: '16%' },
                    { label: t('Applies from'), width: '20%' },
                    { label: t('Results scored'), width: '16%' },
                ]}
                emptyText={t('No points versions yet.')}
                rows={schemes}
                renderCells={(scheme) => (
                    <>
                        <ListingCell className="font-medium">
                            v{scheme.version_number}
                        </ListingCell>
                        <ListingCell>{scheme.name}</ListingCell>
                        <ListingCell>
                            <StatusBadge status={scheme.status} />
                        </ListingCell>
                        <ListingCell>
                            {scheme.status === 'draft'
                                ? (scheme.effective_from ?? '—')
                                : (scheme.effective_from ??
                                  t('Since the beginning'))}
                        </ListingCell>
                        <ListingCell className="tabular-nums">
                            {scheme.results_scored}
                        </ListingCell>
                        <ListingCell>
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-7 px-2 text-xs"
                                asChild
                            >
                                <Link
                                    href={PointSchemeController.show.url(
                                        scheme.id,
                                    )}
                                >
                                    {scheme.status === 'draft'
                                        ? t('Edit')
                                        : t('View')}
                                </Link>
                            </Button>
                        </ListingCell>
                    </>
                )}
            />
        </>
    );
}

Index.layout = {
    breadcrumbs: [
        { title: 'Points versions', href: PointSchemeController.index.url() },
    ],
};
