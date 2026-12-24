import { Head, InfiniteScroll, router } from '@inertiajs/react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { Fragment, useState } from 'react';
import { DiffView } from '@/components/audit/diff-view';
import {
    DateRangePill,
    OptionFilterPill,
    dateRangePresets,
} from '@/components/data-table/filter-pill';
import { ListingLayout } from '@/components/data-table/listing-layout';
import {
    ListingCell,
    SerialCell,
    SerialHead,
    listingHeadCellClass,
    listingTableClass,
} from '@/components/data-table/table-primitives';
import { Badge } from '@/components/ui/badge';
import {
    Table,
    TableBody,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useDebouncedSearch } from '@/hooks/use-listing-filters';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';

type Log = {
    id: number;
    at: string;
    entity: string;
    entity_id: number | null;
    action: string;
    source: string | null;
    actor_type: string | null;
    actor_name: string | null;
    ip_address: string | null;
    user_agent: string | null;
    url: string | null;
    http_method: string | null;
    request_id: string | null;
    diff: Record<string, unknown> | null;
};

type Filters = {
    entity: string | null;
    action: string | null;
    actor_type: string | null;
    source: string | null;
    from: string | null;
    to: string | null;
    q: string | null;
};

type Props = {
    logs: {
        data: Log[];
        total?: number;
    };
    filters: Filters;
    entities: string[];
    actions: string[];
};

const ACTOR_TYPES = ['user', 'external_coach', 'system'];
const SOURCES = ['web', 'console'];

function humanize(value: string): string {
    return value.replaceAll('_', ' ');
}

function humanizedOptions(values: string[]) {
    return values.map((value) => ({ value, label: humanize(value) }));
}

export default function AuditLogsIndex({
    logs,
    filters,
    entities,
    actions,
}: Props) {
    const { t } = useTranslation();
    const [expanded, setExpanded] = useState<number | null>(null);
    const hasFilters = Object.values(filters).some(Boolean);

    /**
     * Not `useListingFilters`: this page reads plain query keys and has to
     * reset the infinite scroll.
     */
    function visit(values: Partial<Filters>) {
        const params = Object.fromEntries(
            Object.entries(values).filter(([, value]) => value),
        );

        router.get('/audit-logs', params, {
            replace: true,
            preserveState: true,
            reset: ['logs'],
        });
    }

    function apply(overrides: Partial<Filters>) {
        visit({ ...filters, ...overrides });
    }

    const [search, setSearch] = useDebouncedSearch(filters.q, (q) =>
        apply({ q }),
    );

    const optionPills: {
        key: 'entity' | 'action' | 'actor_type' | 'source';
        label: string;
        options: { value: string; label: string }[];
    }[] = [
        {
            key: 'entity',
            label: t('Record type'),
            options: entities.map((value) => ({ value, label: value })),
        },
        {
            key: 'action',
            label: t('Action'),
            options: humanizedOptions(actions),
        },
        {
            key: 'actor_type',
            label: t('Actor'),
            options: humanizedOptions(ACTOR_TYPES),
        },
        {
            key: 'source',
            label: t('Source'),
            options: humanizedOptions(SOURCES),
        },
    ];

    return (
        <>
            <Head title={t('Audit logs')} />

            <ListingLayout
                title={t('Audit logs')}
                description={t(
                    'Who changed or accessed what, when and from where.',
                )}
                search={{
                    value: search,
                    onChange: setSearch,
                    placeholder: t('Record ID, request ID or IP'),
                }}
                filters={[
                    ...optionPills.map(({ key, label, options }) => (
                        <OptionFilterPill
                            key={key}
                            label={label}
                            options={options}
                            value={filters[key]}
                            onChange={(value) =>
                                apply({ [key]: value ?? null })
                            }
                            searchPlaceholder={
                                options.length > 8 ? t('Search…') : undefined
                            }
                        />
                    )),
                    <DateRangePill
                        key="date"
                        label={t('Date')}
                        from={filters.from ?? ''}
                        to={filters.to ?? ''}
                        onChange={(from, to) => apply({ from, to })}
                        presets={dateRangePresets(t)}
                    />,
                ]}
                hasFilters={hasFilters}
                onClearFilters={() => visit({})}
                footer={
                    <p className="shrink-0 text-xs text-muted-foreground">
                        {logs.data.length} {t('of')}{' '}
                        {logs.total ?? logs.data.length} {t('entries')}
                    </p>
                }
            >
                <div
                    scroll-region=""
                    style={{ height: '100%' }}
                    className="h-full min-h-0 overflow-auto rounded-xl border bg-card [&_[data-slot=table-container]]:overflow-visible"
                >
                    <InfiniteScroll
                        data="logs"
                        buffer={400}
                        itemsElement="#audit-log-rows"
                        preserveUrl
                        loading={
                            <p className="py-3 text-center text-xs text-muted-foreground">
                                {t('Loading…')}
                            </p>
                        }
                    >
                        <Table
                            className={`${listingTableClass} min-w-[1000px]`}
                        >
                            <colgroup>
                                <col className="w-8" />
                                <col className="w-11" />
                                <col className="w-[175px]" />
                                <col className="w-[200px]" />
                                <col className="w-[140px]" />
                                <col className="w-[160px]" />
                                <col className="w-[110px]" />
                                <col className="w-[130px]" />
                                <col />
                            </colgroup>
                            <TableHeader className="sticky top-0 z-20">
                                <TableRow className="hover:bg-transparent">
                                    <TableHead
                                        className={listingHeadCellClass}
                                    />
                                    <SerialHead />
                                    {[
                                        'When',
                                        'Actor',
                                        'Action',
                                        'Record',
                                        'Source',
                                        'IP address',
                                        'Request',
                                    ].map((label) => (
                                        <TableHead
                                            key={label}
                                            className={listingHeadCellClass}
                                        >
                                            {t(label)}
                                        </TableHead>
                                    ))}
                                </TableRow>
                            </TableHeader>
                            <TableBody id="audit-log-rows">
                                {logs.data.length === 0 ? (
                                    <TableRow>
                                        <ListingCell
                                            colSpan={9}
                                            className="py-12 text-center text-muted-foreground"
                                        >
                                            {t('No audit entries found.')}
                                        </ListingCell>
                                    </TableRow>
                                ) : (
                                    logs.data.map((log, index) => (
                                        <Fragment key={log.id}>
                                            <TableRow
                                                className="cursor-pointer hover:bg-muted/30"
                                                onClick={() =>
                                                    setExpanded(
                                                        expanded === log.id
                                                            ? null
                                                            : log.id,
                                                    )
                                                }
                                            >
                                                <ListingCell>
                                                    {expanded === log.id ? (
                                                        <ChevronDown className="size-3.5" />
                                                    ) : (
                                                        <ChevronRight className="size-3.5" />
                                                    )}
                                                </ListingCell>
                                                <SerialCell
                                                    number={index + 1}
                                                />
                                                <ListingCell>
                                                    {formatDate(log.at, '-')}{' '}
                                                    <span className="text-muted-foreground">
                                                        {new Date(
                                                            log.at,
                                                        ).toLocaleTimeString()}
                                                    </span>
                                                </ListingCell>
                                                <ListingCell>
                                                    <span className="font-medium">
                                                        {log.actor_name ??
                                                            humanize(
                                                                log.actor_type ??
                                                                    '-',
                                                            )}
                                                    </span>{' '}
                                                    <span className="text-muted-foreground">
                                                        {log.actor_name &&
                                                            humanize(
                                                                log.actor_type ??
                                                                    '',
                                                            )}
                                                    </span>
                                                </ListingCell>
                                                <ListingCell>
                                                    <Badge
                                                        variant="outline"
                                                        className="px-1.5 py-0 text-[10px]"
                                                    >
                                                        {humanize(log.action)}
                                                    </Badge>
                                                </ListingCell>
                                                <ListingCell>
                                                    {log.entity}
                                                    {log.entity_id
                                                        ? ` #${log.entity_id}`
                                                        : ''}
                                                </ListingCell>
                                                <ListingCell>
                                                    {log.source ?? '-'}
                                                </ListingCell>
                                                <ListingCell>
                                                    {log.ip_address ?? '-'}
                                                </ListingCell>
                                                <ListingCell>
                                                    {log.request_id ? (
                                                        <button
                                                            type="button"
                                                            title={t(
                                                                'Show everything from this request',
                                                            )}
                                                            className="font-mono text-primary hover:underline"
                                                            onClick={(
                                                                event,
                                                            ) => {
                                                                event.stopPropagation();
                                                                setSearch(
                                                                    log.request_id ??
                                                                        '',
                                                                );
                                                            }}
                                                        >
                                                            {log.request_id.slice(
                                                                0,
                                                                8,
                                                            )}
                                                        </button>
                                                    ) : (
                                                        '-'
                                                    )}
                                                </ListingCell>
                                            </TableRow>
                                            {expanded === log.id && (
                                                <TableRow className="hover:bg-transparent">
                                                    <ListingCell
                                                        colSpan={9}
                                                        className="border-b bg-muted/20 p-3 text-xs"
                                                    >
                                                        <dl className="mb-2 grid gap-1 sm:grid-cols-2">
                                                            <div>
                                                                <dt className="inline text-muted-foreground">
                                                                    {t('URL')}
                                                                    :{' '}
                                                                </dt>
                                                                <dd className="inline break-all">
                                                                    {
                                                                        log.http_method
                                                                    }{' '}
                                                                    {log.url ??
                                                                        '-'}
                                                                </dd>
                                                            </div>
                                                            <div>
                                                                <dt className="inline text-muted-foreground">
                                                                    {t(
                                                                        'Device',
                                                                    )}
                                                                    :{' '}
                                                                </dt>
                                                                <dd className="inline break-all">
                                                                    {log.user_agent ??
                                                                        '-'}
                                                                </dd>
                                                            </div>
                                                        </dl>
                                                        <DiffView
                                                            diff={log.diff}
                                                        />
                                                    </ListingCell>
                                                </TableRow>
                                            )}
                                        </Fragment>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </InfiniteScroll>
                </div>
            </ListingLayout>
        </>
    );
}
