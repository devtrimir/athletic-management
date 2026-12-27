import { Head, Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useMemo } from 'react';
import DesignationController from '@/actions/App/Http/Controllers/Settings/DesignationController';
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
import { Button } from '@/components/ui/button';
import { matchesOption, useLocalFilters } from '@/hooks/use-listing-filters';
import { useTranslation } from '@/hooks/use-translation';

type Rank = { code: string; name: string };
type Designation = {
    id: number;
    code: string;
    name: string;
    short_name: string | null;
    designation_order: number;
    mapped_rank_code: string | null;
    designation_type: string | null;
    is_active: boolean;
    rank?: Rank | null;
};

export default function Index({
    designations,
}: {
    designations: Designation[];
}) {
    const { t } = useTranslation();
    const { query, setQuery, values, setValue, clear, hasFilters } =
        useLocalFilters();

    const filtered = useMemo(() => {
        const q = query.toLowerCase().trim();

        return designations.filter(
            (designation) =>
                matchesOption(designation.designation_type, values.type) &&
                matchesOption(designation.mapped_rank_code, values.rank) &&
                matchesOption(designation.is_active, values.status) &&
                [
                    designation.code,
                    designation.name,
                    designation.short_name ?? '',
                    designation.designation_type ?? '',
                    designation.rank?.name ?? '',
                ].some((v) => v.toLowerCase().includes(q)),
        );
    }, [designations, query, values]);

    const rankOptions = distinctOptions(
        designations.map((designation) => designation.mapped_rank_code),
    ).map(({ value }) => ({
        value,
        label:
            designations.find((row) => row.rank?.code === value)?.rank?.name ??
            value,
    }));

    return (
        <>
            <Head title={t('Designations')} />
            <h1 className="sr-only">{t('Designations')}</h1>
            <SettingsListing
                title={t('Designations')}
                description={t('Manage designation reference records')}
                actions={
                    <Button asChild size="sm">
                        <Link href={DesignationController.create.url()}>
                            <Plus className="mr-1.5 h-4 w-4" />
                            {t('New designation')}
                        </Link>
                    </Button>
                }
                search={{
                    value: query,
                    onChange: setQuery,
                    placeholder: t('Search designations…'),
                }}
                filters={[
                    <OptionFilterPill
                        key="type"
                        label={t('Type')}
                        options={distinctOptions(
                            designations.map((row) => row.designation_type),
                        )}
                        value={values.type}
                        onChange={(value) => setValue('type', value)}
                    />,
                    <OptionFilterPill
                        key="rank"
                        label={t('Rank')}
                        options={rankOptions}
                        value={values.rank}
                        onChange={(value) => setValue('rank', value)}
                        searchPlaceholder={t('Search ranks…')}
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
                    { label: t('Rank') },
                    { label: t('Order') },
                    { label: t('Type') },
                    { label: t('Status') },
                ]}
                emptyText={
                    designations.length === 0
                        ? t('No designations yet.')
                        : t('No designations match your search.')
                }
                rows={filtered}
                renderCells={(designation) => (
                    <>
                        <ListingCell className="font-mono text-xs">
                            {designation.code}
                        </ListingCell>
                        <ListingCell>
                            <div className="font-medium">
                                {designation.name}
                            </div>
                        </ListingCell>
                        <ListingCell>
                            {designation.rank?.name ??
                                designation.mapped_rank_code ??
                                '—'}
                        </ListingCell>
                        <ListingCell>
                            {designation.designation_order}
                        </ListingCell>
                        <ListingCell>
                            {designation.designation_type ?? '—'}
                        </ListingCell>
                        <ListingCell>
                            <ActiveBadge active={designation.is_active} />
                        </ListingCell>
                        <SettingsRowActions
                            editUrl={DesignationController.edit.url(
                                designation.id,
                            )}
                            deleteForm={DesignationController.destroy.form(
                                designation.id,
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
        { title: 'Designations', href: DesignationController.index.url() },
    ],
};
