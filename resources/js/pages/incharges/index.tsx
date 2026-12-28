import { Head, Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import InchargeController from '@/actions/App/Http/Controllers/InchargeController';
import { ListingLayout } from '@/components/data-table/listing-layout';
import { inchargeFilterPills } from '@/components/incharges/list/incharge-filter-pills';
import { InchargesTable } from '@/components/incharges/list/incharges-table';
import { INCHARGES_TABLE } from '@/components/incharges/list/table-columns';
import type { InchargesIndexProps } from '@/components/incharges/list/types';
import { useInchargeFilters } from '@/components/incharges/list/use-incharge-filters';
import { ListingPagination } from '@/components/listing-pagination';
import { Button } from '@/components/ui/button';
import { useStatusOptions } from '@/hooks/use-status-options';
import { useTranslation } from '@/hooks/use-translation';

export default function InchargesIndex({
    incharges,
    filters,
    perPage,
    ...lists
}: InchargesIndexProps) {
    const { t } = useTranslation();
    const statusOptions = useStatusOptions('incharges');
    const inchargeFilters = useInchargeFilters(filters, perPage);

    return (
        <>
            <Head title={t('Team Prabhari')} />

            <ListingLayout
                title={t('Team Prabhari')}
                description={t('Manage team prabhari and their assignments.')}
                search={{
                    value: inchargeFilters.search,
                    onChange: inchargeFilters.setSearch,
                    placeholder: t(
                        'Search team prabhari by name, PNO, or rank',
                    ),
                }}
                columnChoice={INCHARGES_TABLE}
                actions={
                    <Button asChild size="sm">
                        <Link href={InchargeController.create.url()}>
                            <Plus className="mr-1.5 h-4 w-4" />
                            {t('Add team prabhari')}
                        </Link>
                    </Button>
                }
                filters={inchargeFilterPills(
                    inchargeFilters,
                    lists,
                    statusOptions.forFilter,
                    t,
                )}
                hasFilters={inchargeFilters.hasFilters}
                onClearFilters={inchargeFilters.clear}
                resultCount={incharges.total}
                footer={
                    <ListingPagination
                        paginator={incharges}
                        itemLabel={t('team prabhari')}
                        rowsPerPage={perPage}
                        className="shrink-0 shadow-sm"
                    />
                }
            >
                <InchargesTable
                    incharges={incharges}
                    ranks={lists.ranks ?? []}
                />
            </ListingLayout>
        </>
    );
}

InchargesIndex.layout = {
    breadcrumbs: [
        { title: 'Team Prabhari', href: InchargeController.index.url() },
    ],
};
