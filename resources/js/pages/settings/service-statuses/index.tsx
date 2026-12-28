import { Head, Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useMemo } from 'react';
import ServiceStatusController from '@/actions/App/Http/Controllers/Settings/ServiceStatusController';
import { OptionFilterPill } from '@/components/data-table/filter-pill/option-filter-pill';
import { ListingCell } from '@/components/data-table/table-primitives';
import type { ServiceStatus } from '@/components/settings/service-statuses/service-status-form';
import {
    SettingsListing,
    SettingsRowActions,
} from '@/components/settings/settings-listing';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { matchesOption, useLocalFilters } from '@/hooks/use-listing-filters';
import { useTranslation } from '@/hooks/use-translation';
import { STATUS_MODULES } from '@/lib/service-status';

type ListedStatus = ServiceStatus & {
    /** Module => number of people who have the status now. */
    people: Record<string, number>;
    /** Also by an archived person or in a status history. */
    is_used: boolean;
};

export default function Index({ statuses }: { statuses: ListedStatus[] }) {
    const { t } = useTranslation();
    const { query, setQuery, values, setValue, clear, hasFilters } =
        useLocalFilters();

    const filtered = useMemo(() => {
        const q = query.toLowerCase().trim();

        return statuses.filter(
            (status) =>
                matchesOption(status.is_active, values.status) &&
                (!values.module || status.modules.includes(values.module)) &&
                [status.name, status.name_en ?? '', status.code].some((text) =>
                    text.toLowerCase().includes(q),
                ),
        );
    }, [statuses, query, values]);

    function deleteBlockedReason(status: ListedStatus): string | undefined {
        if (status.is_protected) {
            return t('Used by the app — cannot delete');
        }

        return status.is_used ? t('In use — cannot delete') : undefined;
    }

    return (
        <>
            <Head title={t('Statuses')} />

            <h1 className="sr-only">{t('Statuses')}</h1>

            <SettingsListing
                title={t('Statuses')}
                description={t(
                    'Manage the statuses of athletes, coaches and team prabharis',
                )}
                actions={
                    <Button asChild size="sm">
                        <Link href={ServiceStatusController.create.url()}>
                            <Plus className="mr-1.5 h-4 w-4" />
                            {t('New status')}
                        </Link>
                    </Button>
                }
                search={{
                    value: query,
                    onChange: setQuery,
                    placeholder: t('Search statuses…'),
                }}
                filters={[
                    <OptionFilterPill
                        key="module"
                        label={t('Used in')}
                        options={STATUS_MODULES.map(({ value, label }) => ({
                            value,
                            label: t(label),
                        }))}
                        value={values.module}
                        onChange={(value) => setValue('module', value)}
                    />,
                    <OptionFilterPill
                        key="status"
                        label={t('Can be chosen')}
                        options={[
                            { value: 'true', label: t('Yes') },
                            { value: 'false', label: t('No') },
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
                    { label: t('Code') },
                    { label: t('Used in') },
                    { label: t('Has left the service') },
                    { label: t('Order') },
                    { label: t('Can be chosen') },
                ]}
                emptyText={t('No statuses match your search.')}
                rows={filtered}
                renderCells={(status) => (
                    <>
                        <ListingCell className="font-medium">
                            {status.name}
                            {status.name_en && (
                                <span className="ml-1.5 text-xs text-muted-foreground">
                                    ({status.name_en})
                                </span>
                            )}
                        </ListingCell>
                        <ListingCell>
                            <Badge variant="outline" className="font-mono">
                                {status.code}
                            </Badge>
                        </ListingCell>
                        <ListingCell>
                            <div className="flex flex-wrap gap-1.5">
                                {STATUS_MODULES.filter(({ value }) =>
                                    status.modules.includes(value),
                                ).map(({ value, label }) => (
                                    <Badge key={value} variant="secondary">
                                        {t(label)}: {status.people[value] ?? 0}
                                    </Badge>
                                ))}
                            </div>
                        </ListingCell>
                        <ListingCell className="text-muted-foreground">
                            {status.has_left ? t('Yes') : t('No')}
                        </ListingCell>
                        <ListingCell className="text-muted-foreground">
                            {status.sort_order}
                        </ListingCell>
                        <ListingCell className="text-muted-foreground">
                            {status.is_active ? t('Yes') : t('No')}
                        </ListingCell>
                        <SettingsRowActions
                            editUrl={ServiceStatusController.edit.url(
                                status.id,
                            )}
                            deleteForm={ServiceStatusController.destroy.form(
                                status.id,
                            )}
                            deleteBlockedReason={deleteBlockedReason(status)}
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
            title: 'Statuses',
            href: ServiceStatusController.index.url(),
        },
    ],
};
