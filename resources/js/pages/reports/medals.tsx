import { Head, setLayoutProps, useHttp, usePage } from '@inertiajs/react';
import { Check, ChevronsUpDown, Download, Printer, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import EventSearchController from '@/actions/App/Http/Controllers/Api/V1/EventSearchController';
import MedalsDetailController from '@/actions/App/Http/Controllers/Api/V1/MedalsDetailController';
import MedalsPivotController from '@/actions/App/Http/Controllers/Api/V1/MedalsPivotController';
import TournamentSearchController from '@/actions/App/Http/Controllers/Api/V1/TournamentSearchController';
import MedalsExportController from '@/actions/App/Http/Controllers/MedalsExportController';
import { FilterPill, OptionList } from '@/components/data-table/filter-pill';
import {
    ListingLayout,
    ListingTable,
} from '@/components/data-table/listing-layout';
import { ListingTabs } from '@/components/data-table/listing-tabs';
import {
    ListingCell,
    SerialCell,
    SerialHead,
    listingHeadCellClass,
} from '@/components/data-table/table-primitives';
import { ListingPagination } from '@/components/listing-pagination';
import type { PaginationLink } from '@/components/listing-pagination';
import { OptionMultiSelect } from '@/components/option-multi-select';
import type { MultiSelectOption } from '@/components/option-multi-select';
import { MedalBadge } from '@/components/reports/medals/medal-badge';
import { MedalDetailDialog } from '@/components/reports/medals/medal-detail-dialog';
import type { MedalQuery, MedalRow } from '@/components/reports/medals/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '@/components/ui/command';
import { Input } from '@/components/ui/input';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { Skeleton } from '@/components/ui/skeleton';
import {
    TableBody,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { MEDAL_TYPES } from '@/lib/medals';
import type { RankOption } from '@/lib/ranks';
import { resolveRankLabel } from '@/lib/ranks';
import { cn } from '@/lib/utils';

// ── Types ─────────────────────────────────────────────────────────────────────

type Sport = { id: number; name: string };
type Tier = { id: number; code: string; label_hi: string; label_en: string };
type Unit = { id: number; name: string };
type Session = { id: number; name: string; is_current: boolean };
type District = { id: number; name: string };
type TournamentOption = {
    id: number;
    session_id: number | null;
    name: string;
    date_from: string | null;
};
type EventOption = {
    id: number;
    tournament_id: number;
    sport_id: number | null;
    name: string;
    tournament_name?: string | null;
};

type TournamentSearchResponse = {
    data: TournamentOption[];
};

type EventSearchResponse = {
    data: EventOption[];
};

type PivotRow = {
    tier: { code: string; label: string; weight: number };
    GOLD: number;
    SILVER: number;
    BRONZE: number;
    MERIT: number;
    display_only: number;
};

type PivotResponse = {
    data: PivotRow[];
    filters: Record<string, unknown>;
    group_by: 'tier' | 'team';
};

type MedalCounts = {
    GOLD: number;
    SILVER: number;
    BRONZE: number;
    MERIT: number;
};

type DetailResponse = {
    data: MedalRow[];
    current_page: number;
    last_page: number;
    total: number;
    per_page: number;
    links: PaginationLink[];
    from: number | null;
    to: number | null;
    medal_counts: MedalCounts;
    medal_total: number;
};

type Filters = {
    year_from: string;
    year_to: string;
    date_from: string;
    date_to: string;
    session_ids: string[];
    sport_ids: string[];
    tier_ids: string[];
    unit_ids: string[];
    district_ids: string[];
    rank_codes: string[];
    player_categories: string[];
    player_levels: string[];
    statuses: string[];
    tournament_ids: string[];
    tournament_name: string;
    venue: string;
    event_name: string;
    event_types: string[];
    event_ids: string[];
    disciplines: string[];
    weight_categories: string[];
    event_gender_classes: string[];
    medal_types: string[];
    genders: string[];
    position_from: string;
    position_to: string;
    has_remarks: string;
    benefit_types: string[];
    benefit_date_from: string;
    benefit_date_to: string;
    order_reference: string;
};

const ALL = 'all';

const GENDER_OPTIONS = [
    { value: 'M', label: 'Male' },
    { value: 'F', label: 'Female' },
    { value: 'O', label: 'Other gender' },
] as const;

const ARRAY_FILTER_KEYS: Array<keyof Filters> = [
    'session_ids',
    'sport_ids',
    'tier_ids',
    'unit_ids',
    'district_ids',
    'rank_codes',
    'player_categories',
    'player_levels',
    'statuses',
    'tournament_ids',
    'event_types',
    'event_ids',
    'disciplines',
    'weight_categories',
    'event_gender_classes',
    'medal_types',
    'genders',
    'benefit_types',
];

const STRING_FILTER_KEYS: Array<keyof Filters> = [
    'year_from',
    'year_to',
    'date_from',
    'date_to',
    'tournament_name',
    'venue',
    'event_name',
    'position_from',
    'position_to',
    'has_remarks',
    'benefit_date_from',
    'benefit_date_to',
    'order_reference',
];
const PLAYER_CATEGORY_OPTIONS = ['GD', 'SPORTS_QUOTA'] as const;
const PLAYER_LEVEL_OPTIONS = [
    'ZONAL',
    'NATIONAL',
    'INTERNATIONAL',
    'AIPSC',
] as const;
const STATUS_OPTIONS = [
    'ACTIVE',
    'RESIGNED',
    'DISMISSED',
    'DECEASED',
    'RETIRED',
] as const;
const EVENT_GENDER_CLASS_OPTIONS = ['M', 'F', 'MIXED', 'OPEN'] as const;
const BENEFIT_TYPE_OPTIONS = [
    'PROMOTION',
    'OUT_OF_TURN_PROMOTION',
    'CASH_AWARD',
    'COMMENDATION',
    'NONE',
    'OTHER',
] as const;
const isTierPivotRow = (row: PivotRow): row is PivotRow => 'tier' in row;

function translateTemplate(
    t: (key: string) => string,
    key: string,
    replacements: Record<string, string | number | null | undefined>,
): string {
    return Object.entries(replacements).reduce(
        (text, [token, value]) =>
            text.split(`:${token}`).join(String(value ?? '')),
        t(key),
    );
}

function translatedLabel(
    t: (key: string) => string,
    label: string,
    value: string | number,
): string {
    return translateTemplate(t, ':label: :value', {
        label: t(label),
        value,
    });
}

function emptyFilters(): Filters {
    return {
        year_from: '',
        year_to: '',
        date_from: '',
        date_to: '',
        session_ids: [],
        sport_ids: [],
        tier_ids: [],
        unit_ids: [],
        district_ids: [],
        rank_codes: [],
        player_categories: [],
        player_levels: [],
        statuses: [],
        tournament_ids: [],
        tournament_name: '',
        venue: '',
        event_name: '',
        event_types: [],
        event_ids: [],
        disciplines: [],
        weight_categories: [],
        event_gender_classes: [],
        medal_types: [],
        genders: [],
        position_from: '',
        position_to: '',
        has_remarks: ALL,
        benefit_types: [],
        benefit_date_from: '',
        benefit_date_to: '',
        order_reference: '',
    };
}

function queryValues(params: URLSearchParams, key: string): string[] {
    return [...params.getAll(`${key}[]`), ...params.getAll(key)].filter(
        Boolean,
    );
}

function readInitialReportQuery(): {
    filters: Filters;
    memberSearch: string;
} {
    const filters = emptyFilters();

    if (typeof window === 'undefined') {
        return { filters, memberSearch: '' };
    }

    const params = new URLSearchParams(window.location.search);

    for (const key of STRING_FILTER_KEYS) {
        const value = params.get(key);

        if (value !== null) {
            filters[key] = value as never;
        }
    }

    for (const key of ARRAY_FILTER_KEYS) {
        filters[key] = queryValues(params, key) as never;
    }

    return {
        filters,
        memberSearch: (params.get('member_name') ?? '').startsWith('Uncaught ')
            ? ''
            : (params.get('member_name') ?? ''),
    };
}

function reportUrl(path: string, params: MedalQuery): string {
    const query = new URLSearchParams();

    for (const [key, value] of Object.entries(params)) {
        if (Array.isArray(value)) {
            for (const item of value) {
                query.append(`${key}[]`, item);
            }

            continue;
        }

        query.set(key, value);
    }

    const queryString = query.toString();

    return queryString ? `${path}?${queryString}` : path;
}

function isTeamEventMedal(row: MedalRow): boolean {
    return row.event.event_type === 'team';
}

function teamEventGroupKey(row: MedalRow): string {
    return [
        row.tournament.id,
        row.event.id,
        row.medal_type,
        row.position ?? '',
    ].join(':');
}

function localizedTierLabel(tier: Tier, locale: string): string {
    return locale === 'en'
        ? tier.label_en || tier.label_hi || tier.code
        : tier.label_hi || tier.label_en || tier.code;
}

function CountCell({
    value,
    strong = false,
}: {
    value: number;
    strong?: boolean;
}) {
    return (
        <span
            className={[
                'inline-flex min-w-8 justify-center rounded-md px-2 py-1 font-mono text-sm tabular-nums',
                strong
                    ? 'bg-foreground font-bold text-background'
                    : value > 0
                      ? 'bg-muted font-semibold text-foreground'
                      : 'text-muted-foreground',
            ].join(' ')}
        >
            {value}
        </span>
    );
}

function DisplayOnlyCell({ value }: { value: number }) {
    return (
        <span
            className={[
                'inline-flex min-w-8 justify-center rounded-md border px-2 py-1 font-mono text-sm tabular-nums',
                value > 0
                    ? 'border-amber-200 bg-amber-50 text-amber-800'
                    : 'border-transparent text-muted-foreground',
            ].join(' ')}
        >
            {value}
        </span>
    );
}

function TableSkeleton() {
    return (
        <div className="space-y-2 rounded-xl border bg-card p-4">
            {[1, 2, 3, 4, 5].map((row) => (
                <Skeleton key={row} className="h-10 w-full" />
            ))}
        </div>
    );
}

function TournamentSearchFilter({
    value,
    yearFrom,
    yearTo,
    sessionIds,
    selectedOption,
    disabled = false,
    onValueChange,
}: {
    value: string[];
    yearFrom: string;
    yearTo: string;
    sessionIds: string[];
    selectedOption: TournamentOption | null;
    disabled?: boolean;
    onValueChange: (value: string[], option: TournamentOption | null) => void;
}) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const [results, setResults] = useState<TournamentOption[]>([]);
    const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(
        undefined,
    );
    const { get, cancel, processing } = useHttp<
        Record<string, never>,
        TournamentSearchResponse
    >({});

    const selectedOptions =
        selectedOption !== null && value.includes(String(selectedOption.id))
            ? [selectedOption]
            : [];

    const loadResults = useCallback(
        (query = '') => {
            cancel();

            get(
                TournamentSearchController.url({
                    query: {
                        q: query,
                        year_from: yearFrom,
                        year_to: yearTo,
                        session_ids: sessionIds,
                    },
                }),
                {
                    onSuccess: (response) => {
                        setResults(
                            (response as unknown as TournamentSearchResponse)
                                .data ?? [],
                        );
                    },
                    onError: () => setResults([]),
                },
            );
        },
        [cancel, get, sessionIds, yearFrom, yearTo],
    );

    useEffect(() => {
        if (!open || disabled) {
            return;
        }

        loadResults();
    }, [disabled, loadResults, open]);

    function handleSearch(query: string) {
        if (disabled) {
            return;
        }

        clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => loadResults(query.trim()), 250);
    }

    function choose(option: TournamentOption) {
        const id = String(option.id);
        onValueChange(
            value.includes(id) ? [] : [id],
            value.includes(id) ? null : option,
        );
        setOpen(false);
    }

    function clearSelection(event: React.MouseEvent<HTMLButtonElement>): void {
        event.preventDefault();
        event.stopPropagation();
        onValueChange([], null);
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    type="button"
                    variant="outline"
                    role="combobox"
                    disabled={disabled}
                    className={[
                        'h-8 w-64 justify-between px-3 text-xs font-normal',
                        selectedOptions.length === 0 && 'text-muted-foreground',
                    ]
                        .filter(Boolean)
                        .join(' ')}
                >
                    <span className="flex min-w-0 items-center gap-1.5">
                        {selectedOptions.length === 0 ? (
                            <span className="truncate">
                                {t('Search tournament')}
                            </span>
                        ) : (
                            <span className="truncate">
                                {selectedOptions[0].name}
                            </span>
                        )}
                    </span>
                    <span className="ml-2 flex shrink-0 items-center gap-1">
                        {selectedOptions.length > 0 && (
                            <button
                                type="button"
                                className="rounded-sm p-0.5 opacity-60 hover:bg-muted hover:opacity-100"
                                onClick={clearSelection}
                                aria-label={t('Clear tournament')}
                            >
                                <X className="size-3" />
                            </button>
                        )}
                        <ChevronsUpDown className="size-3.5 opacity-50" />
                    </span>
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[360px] p-0" align="start">
                <Command shouldFilter={false}>
                    <CommandInput
                        placeholder={t('Search tournaments…')}
                        disabled={disabled}
                        onValueChange={handleSearch}
                    />
                    <CommandList className="max-h-72">
                        {processing && (
                            <div className="space-y-1 p-2">
                                <Skeleton className="h-8 w-full" />
                                <Skeleton className="h-8 w-full" />
                            </div>
                        )}
                        {!processing && results.length === 0 && (
                            <CommandEmpty>{t('No results.')}</CommandEmpty>
                        )}
                        <CommandGroup>
                            {results.map((option) => {
                                const selected = value.includes(
                                    String(option.id),
                                );

                                return (
                                    <CommandItem
                                        key={option.id}
                                        value={`${option.name} ${option.date_from ?? ''}`}
                                        onSelect={() => choose(option)}
                                    >
                                        <Check
                                            className={[
                                                'mr-2 size-4',
                                                selected
                                                    ? 'opacity-100'
                                                    : 'opacity-0',
                                            ].join(' ')}
                                        />
                                        <div className="min-w-0">
                                            <div className="truncate font-medium">
                                                {option.name}
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                {formatDate(option.date_from)}
                                            </div>
                                        </div>
                                    </CommandItem>
                                );
                            })}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}

function EventSearchFilter({
    value,
    yearFrom,
    yearTo,
    sportIds,
    tournamentIds,
    selectedOption,
    onValueChange,
}: {
    value: string[];
    yearFrom: string;
    yearTo: string;
    sportIds: string[];
    tournamentIds: string[];
    selectedOption: EventOption | null;
    onValueChange: (value: string[], option: EventOption | null) => void;
}) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const [results, setResults] = useState<EventOption[]>([]);
    const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(
        undefined,
    );
    const { get, cancel, processing } = useHttp<
        Record<string, never>,
        EventSearchResponse
    >({});

    const selectedOptions =
        selectedOption !== null && value.includes(String(selectedOption.id))
            ? [selectedOption]
            : [];

    const loadResults = useCallback(
        (query = '') => {
            cancel();
            get(
                EventSearchController.url({
                    query: {
                        q: query,
                        year_from: yearFrom,
                        year_to: yearTo,
                        sport_ids: sportIds,
                        tournament_ids: tournamentIds,
                    },
                }),
                {
                    onSuccess: (response) => {
                        setResults(
                            (response as unknown as EventSearchResponse).data ??
                                [],
                        );
                    },
                    onError: () => setResults([]),
                },
            );
        },
        [cancel, get, sportIds, tournamentIds, yearFrom, yearTo],
    );

    useEffect(() => {
        if (!open) {
            return;
        }

        loadResults();
    }, [loadResults, open]);

    function handleSearch(query: string) {
        clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => loadResults(query.trim()), 250);
    }

    function choose(option: EventOption) {
        const id = String(option.id);
        const selected = value.includes(id);

        onValueChange(selected ? [] : [id], selected ? null : option);
        setOpen(false);
    }

    function clearSelection(event: React.MouseEvent<HTMLButtonElement>): void {
        event.preventDefault();
        event.stopPropagation();
        onValueChange([], null);
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    type="button"
                    variant="outline"
                    role="combobox"
                    className={[
                        'h-8 w-56 justify-between px-3 text-xs font-normal',
                        selectedOptions.length === 0 && 'text-muted-foreground',
                    ]
                        .filter(Boolean)
                        .join(' ')}
                >
                    <span className="flex min-w-0 items-center gap-1.5">
                        {selectedOptions.length === 0 ? (
                            <span className="truncate">
                                {t('Search event')}
                            </span>
                        ) : (
                            <span className="truncate">
                                {selectedOptions[0].name}
                            </span>
                        )}
                    </span>
                    <span className="ml-2 flex shrink-0 items-center gap-1">
                        {selectedOptions.length > 0 && (
                            <button
                                type="button"
                                className="rounded-sm p-0.5 opacity-60 hover:bg-muted hover:opacity-100"
                                onClick={clearSelection}
                                aria-label={t('Clear event')}
                            >
                                <X className="size-3" />
                            </button>
                        )}
                        <ChevronsUpDown className="size-3.5 opacity-50" />
                    </span>
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[360px] p-0" align="start">
                <Command shouldFilter={false}>
                    <CommandInput
                        placeholder={t('Search events…')}
                        onValueChange={handleSearch}
                    />
                    <CommandList className="max-h-72">
                        {processing && (
                            <div className="space-y-1 p-2">
                                <Skeleton className="h-8 w-full" />
                                <Skeleton className="h-8 w-full" />
                            </div>
                        )}
                        {!processing && results.length === 0 && (
                            <CommandEmpty>{t('No results.')}</CommandEmpty>
                        )}
                        <CommandGroup>
                            {results.map((option) => {
                                const selected = value.includes(
                                    String(option.id),
                                );

                                return (
                                    <CommandItem
                                        key={option.id}
                                        value={`${option.name} ${option.tournament_name ?? ''}`}
                                        onSelect={() => choose(option)}
                                    >
                                        <Check
                                            className={[
                                                'mr-2 size-4',
                                                selected
                                                    ? 'opacity-100'
                                                    : 'opacity-0',
                                            ].join(' ')}
                                        />
                                        <div className="min-w-0">
                                            <div className="truncate font-medium">
                                                {option.name}
                                            </div>
                                            {option.tournament_name && (
                                                <div className="text-xs text-muted-foreground">
                                                    {option.tournament_name}
                                                </div>
                                            )}
                                        </div>
                                    </CommandItem>
                                );
                            })}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}

function buildQueryString(params: MedalQuery): string {
    const query = new URLSearchParams();

    for (const [key, value] of Object.entries(params)) {
        if (Array.isArray(value)) {
            value.forEach((item) => query.append(`${key}[]`, item));

            continue;
        }

        query.set(key, value);
    }

    return query.toString();
}

// ── Main component ────────────────────────────────────────────────────────────

export default function ReportsMedals({
    sessions,
    sports,
    tiers,
    units,
    districts,
    ranks,
    venues,
    disciplines,
    weightCategories,
    initialTab,
}: {
    defaultYearFrom: number | null;
    defaultYearTo: number | null;
    defaultSessionId: number | null;
    sessions: Session[];
    sports: Sport[];
    tiers: Tier[];
    units: Unit[];
    districts: District[];
    ranks: RankOption[];
    venues: string[];
    disciplines: string[];
    weightCategories: string[];
    initialTab?: 'tally' | 'detail';
}) {
    const { t } = useTranslation();
    const { locale = 'en' } = usePage().props as { locale?: string };
    const [tab, setTab] = useState<'tally' | 'detail'>(
        initialTab === 'detail' ? 'detail' : 'tally',
    );
    const pageTitle = tab === 'detail' ? t('Medal Detail') : t('Medal Tally');

    setLayoutProps({
        breadcrumbs: [{ title: t('Reports') }, { title: pageTitle }],
    });

    const [initialQuery] = useState(readInitialReportQuery);
    const [filters, setFilters] = useState<Filters>(initialQuery.filters);

    const [memberSearch, setMemberSearch] = useState(initialQuery.memberSearch);
    const memberSearchRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const [memberSearchDraft, setMemberSearchDraft] = useState(
        initialQuery.memberSearch,
    );
    const [yearDraft, setYearDraft] = useState({
        year_from: initialQuery.filters.year_from,
        year_to: initialQuery.filters.year_to,
    });
    const [selectedTournamentOption, setSelectedTournamentOption] =
        useState<TournamentOption | null>(null);
    const [selectedEventOption, setSelectedEventOption] =
        useState<EventOption | null>(null);

    const [tallyMode, setTallyMode] = useState<'tier' | 'team'>('tier');
    const [perPage, setPerPage] = useState(25);
    const [page, setPage] = useState(1);
    const [advancedOpen, setAdvancedOpen] = useState(false);

    // Pivot (tally)
    const [pivotRows, setPivotRows] = useState<PivotRow[] | null>(null);
    const pivotRequestId = useRef(0);
    const { get: getPivot, processing: pivotLoading } = useHttp<
        Record<string, never>,
        PivotResponse
    >({});

    // Detail
    const [detailData, setDetailData] = useState<DetailResponse | null>(null);
    const { get: getDetail, processing: detailLoading } = useHttp<
        Record<string, never>,
        DetailResponse
    >({});
    const [pivotGrouping, setPivotGrouping] = useState<'tier' | 'team'>('tier');

    // Modals
    const [selectedRow, setSelectedRow] = useState<MedalRow | null>(null);
    const [modalOpen, setModalOpen] = useState(false);

    const hasFilterValue = (value: string | string[]): boolean =>
        Array.isArray(value) ? value.length > 0 : value !== '' && value !== ALL;

    const hasAnyFilter =
        Object.values(filters).some(hasFilterValue) || !!memberSearch;

    const buildParams = useCallback(
        (extra?: Record<string, string | number | string[]>): MedalQuery => {
            const p: Record<string, string | string[]> = {};

            for (const [key, value] of Object.entries(filters)) {
                if (Array.isArray(value)) {
                    if (value.length > 0) {
                        p[key] = value;
                    }

                    continue;
                }

                if (value !== '' && value !== ALL) {
                    p[key] = value;
                }
            }

            if (memberSearch) {
                p['member_name'] = memberSearch;
            }

            if (extra) {
                for (const [k, v] of Object.entries(extra)) {
                    if (Array.isArray(v)) {
                        if (v.length > 0) {
                            p[k] = v;
                        }

                        continue;
                    }

                    p[k] = String(v);
                }
            }

            return p;
        },
        [filters, memberSearch],
    );

    const buildDownloadQuery = useCallback(
        (extra?: Record<string, string | number | string[]>): MedalQuery => {
            return buildParams(extra);
        },
        [buildParams],
    );

    // Fetch pivot
    useEffect(() => {
        if (tab !== 'tally') {
            return;
        }

        const requestId = ++pivotRequestId.current;

        getPivot(
            MedalsPivotController.url({
                query: buildParams(
                    tallyMode === 'team' ? { group_by: 'team' } : undefined,
                ),
            }),
            {
                onSuccess: (res) => {
                    if (pivotRequestId.current !== requestId) {
                        return;
                    }

                    const r = res as unknown as PivotResponse;
                    setPivotGrouping(r?.group_by === 'team' ? 'team' : 'tier');
                    setPivotRows(Array.isArray(r?.data) ? r.data : []);
                },
                onError: () => {
                    if (pivotRequestId.current !== requestId) {
                        return;
                    }

                    setPivotGrouping('tier');
                    setPivotRows([]);
                },
            },
        );
    }, [filters, memberSearch, tab, tallyMode, getPivot, buildParams]);

    // Fetch detail
    useEffect(() => {
        if (tab !== 'detail') {
            return;
        }

        getDetail(
            MedalsDetailController.url({
                query: buildParams({ per_page: perPage, page }),
            }),
            {
                onSuccess: (res) => {
                    setDetailData(res as unknown as DetailResponse);
                },
                onError: () => setDetailData(null),
            },
        );
    }, [filters, memberSearch, tab, perPage, page, getDetail, buildParams]);

    // Reset page when filters change
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setPage(1);
    }, [filters, memberSearch, perPage]);

    const handleMemberSearchChange = (val: string) => {
        setMemberSearchDraft(val);

        if (memberSearchRef.current) {
            clearTimeout(memberSearchRef.current);
        }

        memberSearchRef.current = setTimeout(
            () => setMemberSearch(val.trim()),
            400,
        );
    };

    const setFilter = (key: keyof Filters, value: string) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
    };

    const setArrayFilter = (key: keyof Filters, value: string[]) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
    };

    const applyYearFilter = () => {
        setSelectedTournamentOption(null);
        setSelectedEventOption(null);
        setFilters((prev) => ({
            ...prev,
            year_from: yearDraft.year_from.trim(),
            year_to: yearDraft.year_to.trim(),
            tournament_ids: [],
            event_ids: [],
        }));
        setSelectedTournamentOption(null);
    };

    const clearYearFilter = () => {
        setYearDraft({ year_from: '', year_to: '' });
        setSelectedTournamentOption(null);
        setSelectedEventOption(null);
        setFilters((prev) => ({
            ...prev,
            year_from: '',
            year_to: '',
            tournament_ids: [],
            event_ids: [],
        }));
    };

    const clearAll = () => {
        setYearDraft({ year_from: '', year_to: '' });
        setSelectedTournamentOption(null);
        setSelectedEventOption(null);
        setFilters(emptyFilters());
        setMemberSearchDraft('');
        setMemberSearch('');
    };

    const printUrl = useCallback(() => {
        const query = buildParams({
            tab,
            ...(tab === 'tally' ? { group_by: tallyMode } : {}),
            page_mode: 'landscape',
            print_sections: tab,
        });
        const qs = buildQueryString(query);

        return `/reports/medals/print${qs ? `?${qs}` : ''}`;
    }, [buildParams, tab, tallyMode]);

    const triggerPrint = () => {
        window.location.href = printUrl();
    };

    const buildExportUrl = () => {
        const query = buildDownloadQuery();

        if (tab === 'tally' && tallyMode === 'team') {
            query.group_by = 'team';
        }

        const qs = buildQueryString(query);

        return MedalsExportController.url() + (qs ? `?${qs}` : '');
    };

    const optionLabels = (
        options: MultiSelectOption[],
        values: string[],
    ): string | undefined => {
        if (values.length === 0) {
            return undefined;
        }

        const labels = options
            .filter((option) => values.includes(option.value))
            .map((option) => option.label);

        return labels.length > 2
            ? `${labels.slice(0, 2).join(', ')} +${labels.length - 2}`
            : labels.join(', ');
    };

    const sessionOptions = sessions.map((session) => ({
        value: String(session.id),
        label: session.name,
    }));
    const sportOptions = sports.map((sport) => ({
        value: String(sport.id),
        label: sport.name,
    }));
    const tierOptions = tiers.map((tier) => ({
        value: String(tier.id),
        label: localizedTierLabel(tier, locale),
    }));
    const unitOptions = units.map((unit) => ({
        value: String(unit.id),
        label: unit.name,
    }));
    const districtOptions = districts.map((district) => ({
        value: String(district.id),
        label: district.name,
    }));
    const rankOptions = ranks.map((rank) => ({
        value: rank.code,
        label: rank.name,
    }));
    const selectedTournamentId = filters.tournament_ids[0] ?? ALL;
    const venueOptions = venues.map((venue) => ({
        value: venue,
        label: venue,
    }));
    const disciplineOptions = disciplines.map((discipline) => ({
        value: discipline,
        label: discipline,
    }));
    const weightCategoryOptions = weightCategories.map((weightCategory) => ({
        value: weightCategory,
        label: weightCategory,
    }));
    const medalOptions = MEDAL_TYPES.map((medal) => ({
        value: medal,
        label: t(medal),
    }));
    const genderOptions = GENDER_OPTIONS.map((gender) => ({
        value: gender.value,
        label: t(gender.label),
    }));
    const playerCategoryOptions = PLAYER_CATEGORY_OPTIONS.map((value) => ({
        value,
        label: t(value),
    }));
    const playerLevelOptions = PLAYER_LEVEL_OPTIONS.map((value) => ({
        value,
        label: t(value),
    }));
    const statusOptions = STATUS_OPTIONS.map((value) => ({
        value,
        label: t(value),
    }));
    const eventGenderClassOptions = EVENT_GENDER_CLASS_OPTIONS.map((value) => ({
        value,
        label: t(value),
    }));
    const benefitTypeOptions = BENEFIT_TYPE_OPTIONS.map((value) => ({
        value,
        label: t(value),
    }));

    // Label helpers
    const yearRangeLabel = (() => {
        const from = filters.year_from || null;
        const to = filters.year_to || null;

        if (from && to && from === to) {
            return from;
        }

        if (from && to) {
            return `${from} – ${to}`;
        }

        if (from) {
            return `≥ ${from}`;
        }

        if (to) {
            return `≤ ${to}`;
        }

        return undefined;
    })();
    const sessionLabel = optionLabels(sessionOptions, filters.session_ids);
    const sportLabel = optionLabels(sportOptions, filters.sport_ids);
    const tournamentLabel = optionLabels(
        selectedTournamentOption === null
            ? []
            : [
                  {
                      value: String(selectedTournamentOption.id),
                      label: selectedTournamentOption.name,
                  },
              ],
        filters.tournament_ids,
    );
    const eventLabel = optionLabels(
        selectedEventOption === null
            ? []
            : [
                  {
                      value: String(selectedEventOption.id),
                      label: selectedEventOption.name,
                  },
              ],
        filters.event_ids,
    );
    const selectedTierLabel = optionLabels(tierOptions, filters.tier_ids);
    const unitLabel = optionLabels(unitOptions, filters.unit_ids);
    const medalLabel = optionLabels(medalOptions, filters.medal_types);
    const genderLabel = optionLabels(genderOptions, filters.genders);

    const grandTotal = pivotRows
        ? pivotRows.reduce(
              (acc, r) => acc + r.GOLD + r.SILVER + r.BRONZE + r.MERIT,
              0,
          )
        : null;
    const displayOnlyTotal = pivotRows
        ? pivotRows.reduce((acc, r) => acc + r.display_only, 0)
        : null;
    const isTeamPivot = tab === 'tally' && pivotGrouping === 'team';
    const tierRows = (pivotRows ?? []).filter(isTierPivotRow);
    const tabQuery = buildParams();
    const isLoading =
        tab === 'tally'
            ? pivotLoading || pivotRows === null
            : detailLoading || detailData === null;
    const isEmpty =
        tab === 'tally'
            ? pivotRows?.length === 0
            : detailData?.data.length === 0;

    return (
        <>
            <Head title={pageTitle} />

            <ListingLayout
                title={pageTitle}
                description={
                    tab === 'detail'
                        ? t(
                              'Player-level medal records with tournament and event context.',
                          )
                        : t(
                              tallyMode === 'team'
                                  ? 'Only events marked as team events are shown here.'
                                  : 'Tier totals exclude display-only medals.',
                          )
                }
                search={{
                    value: memberSearchDraft,
                    onChange: handleMemberSearchChange,
                    placeholder: t('Search athlete / PNO…'),
                }}
                actions={
                    <>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={triggerPrint}
                        >
                            <Printer className="mr-1.5 size-4" />
                            {t('Print')}
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                window.location.href = buildExportUrl();
                            }}
                        >
                            <Download className="mr-1.5 size-4" />
                            {t('Export CSV')}
                        </Button>
                    </>
                }
                tabs={
                    <ListingTabs
                        value={tab}
                        preserveState={false}
                        tabs={[
                            {
                                value: 'tally',
                                label: t('Medal Tally'),
                                href: reportUrl('/reports/medals', tabQuery),
                            },
                            {
                                value: 'detail',
                                label: t('Medal Detail'),
                                href: reportUrl(
                                    '/reports/medals/detail',
                                    tabQuery,
                                ),
                            },
                        ]}
                    />
                }
                filters={[
                    <FilterPill
                        key="year"
                        label={t('Year')}
                        activeLabel={yearRangeLabel}
                        onClear={clearYearFilter}
                    >
                        <div className="flex w-52 flex-col gap-3 p-3">
                            <div className="space-y-1">
                                <label className="text-xs text-muted-foreground">
                                    {t('From year')}
                                </label>
                                <Input
                                    type="number"
                                    min={1900}
                                    max={2099}
                                    placeholder="e.g. 2019"
                                    value={yearDraft.year_from}
                                    onChange={(e) =>
                                        setYearDraft((prev) => ({
                                            ...prev,
                                            year_from: e.target.value,
                                        }))
                                    }
                                    className="h-8 text-sm"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs text-muted-foreground">
                                    {t('To year')}
                                </label>
                                <Input
                                    type="number"
                                    min={1900}
                                    max={2099}
                                    placeholder="e.g. 2026"
                                    value={yearDraft.year_to}
                                    onChange={(e) =>
                                        setYearDraft((prev) => ({
                                            ...prev,
                                            year_to: e.target.value,
                                        }))
                                    }
                                    className="h-8 text-sm"
                                />
                            </div>
                            <div className="flex items-center justify-end gap-2 border-t pt-3">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={clearYearFilter}
                                >
                                    {t('Clear')}
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={applyYearFilter}
                                >
                                    {t('Apply')}
                                </Button>
                            </div>
                        </div>
                    </FilterPill>,
                    <OptionMultiSelect
                        key="session"
                        value={filters.session_ids}
                        onValueChange={(value) => {
                            setSelectedTournamentOption(null);
                            setSelectedEventOption(null);
                            setFilters((prev) => ({
                                ...prev,
                                session_ids: value,
                                tournament_ids: [],
                                event_ids: [],
                            }));
                        }}
                        options={sessionOptions}
                        placeholder={t('All Sessions')}
                        searchPlaceholder={t('Search sessions…')}
                        className="h-8 w-44 text-xs"
                    />,
                    <OptionMultiSelect
                        key="tier"
                        value={filters.tier_ids}
                        onValueChange={(value) =>
                            setArrayFilter('tier_ids', value)
                        }
                        options={tierOptions}
                        placeholder={t('All Tiers')}
                        searchPlaceholder={t('Search tiers…')}
                        className="h-8 w-40 text-xs"
                    />,
                    <TournamentSearchFilter
                        key="tournament"
                        value={filters.tournament_ids}
                        yearFrom={filters.year_from}
                        yearTo={filters.year_to}
                        sessionIds={filters.session_ids}
                        selectedOption={selectedTournamentOption}
                        disabled={
                            !yearRangeLabel && filters.session_ids.length === 0
                        }
                        onValueChange={(value, option) => {
                            setSelectedTournamentOption(option);
                            setSelectedEventOption(null);
                            setFilters((prev) => ({
                                ...prev,
                                tournament_ids: value,
                                event_ids: [],
                            }));
                        }}
                    />,
                    <OptionMultiSelect
                        key="sport"
                        value={filters.sport_ids}
                        onValueChange={(value) => {
                            setSelectedEventOption(null);
                            setFilters((prev) => ({
                                ...prev,
                                sport_ids: value,
                                event_ids: [],
                            }));
                        }}
                        options={sportOptions}
                        placeholder={t('All Sports')}
                        searchPlaceholder={t('Search sports…')}
                        className="h-8 w-44 text-xs"
                    />,
                    ...(selectedTournamentId !== ALL ||
                    filters.sport_ids.length > 0
                        ? [
                              <EventSearchFilter
                                  key="event"
                                  value={filters.event_ids}
                                  yearFrom={filters.year_from}
                                  yearTo={filters.year_to}
                                  sportIds={filters.sport_ids}
                                  tournamentIds={filters.tournament_ids}
                                  selectedOption={selectedEventOption}
                                  onValueChange={(value, option) => {
                                      setSelectedEventOption(option);
                                      setFilters((prev) => ({
                                          ...prev,
                                          event_ids: value,
                                      }));
                                  }}
                              />,
                          ]
                        : []),
                    <OptionMultiSelect
                        key="medal"
                        value={filters.medal_types}
                        onValueChange={(value) =>
                            setArrayFilter('medal_types', value)
                        }
                        options={medalOptions}
                        placeholder={t('All Medals')}
                        className="h-8 w-40 text-xs"
                    />,
                    <Button
                        key="advanced"
                        type="button"
                        variant={advancedOpen ? 'secondary' : 'outline'}
                        size="sm"
                        onClick={() => setAdvancedOpen((open) => !open)}
                    >
                        {t('Advanced filters')}
                    </Button>,
                ]}
                hasFilters={hasAnyFilter}
                onClearFilters={clearAll}
                banner={
                    <>
                        {hasAnyFilter && (
                            <div className="flex flex-wrap gap-1.5 text-xs text-muted-foreground">
                                {[
                                    yearRangeLabel
                                        ? translatedLabel(
                                              t,
                                              'Year',
                                              yearRangeLabel,
                                          )
                                        : null,
                                    sessionLabel
                                        ? translatedLabel(
                                              t,
                                              'Session',
                                              sessionLabel,
                                          )
                                        : null,
                                    tournamentLabel
                                        ? translatedLabel(
                                              t,
                                              'Tournament',
                                              tournamentLabel,
                                          )
                                        : null,
                                    eventLabel
                                        ? translatedLabel(
                                              t,
                                              'Event',
                                              eventLabel,
                                          )
                                        : null,
                                    sportLabel
                                        ? translatedLabel(
                                              t,
                                              'Sport',
                                              sportLabel,
                                          )
                                        : null,
                                    selectedTierLabel
                                        ? translatedLabel(
                                              t,
                                              'Tier',
                                              selectedTierLabel,
                                          )
                                        : null,
                                    unitLabel
                                        ? translatedLabel(
                                              t,
                                              'Posting',
                                              unitLabel,
                                          )
                                        : null,
                                    medalLabel
                                        ? translatedLabel(
                                              t,
                                              'Medal',
                                              medalLabel,
                                          )
                                        : null,
                                    genderLabel
                                        ? translatedLabel(
                                              t,
                                              'Gender',
                                              genderLabel,
                                          )
                                        : null,
                                    memberSearch
                                        ? translatedLabel(
                                              t,
                                              'Athlete',
                                              memberSearch,
                                          )
                                        : null,
                                ]
                                    .filter(Boolean)
                                    .map((label) => (
                                        <span
                                            key={label}
                                            className="rounded-md border bg-muted/30 px-2 py-1"
                                        >
                                            {label}
                                        </span>
                                    ))}
                            </div>
                        )}

                        {advancedOpen && (
                            <div className="grid max-h-[45svh] shrink-0 gap-4 overflow-y-auto rounded-xl border bg-muted/20 p-4 lg:grid-cols-4">
                                <div className="space-y-3">
                                    <h3 className="text-xs font-semibold text-muted-foreground uppercase">
                                        {t('Athlete')}
                                    </h3>
                                    <OptionMultiSelect
                                        value={filters.rank_codes}
                                        onValueChange={(value) =>
                                            setArrayFilter('rank_codes', value)
                                        }
                                        options={rankOptions}
                                        placeholder={t('All Ranks')}
                                        searchPlaceholder={t('Search ranks…')}
                                    />
                                    <OptionMultiSelect
                                        value={filters.district_ids}
                                        onValueChange={(value) =>
                                            setArrayFilter(
                                                'district_ids',
                                                value,
                                            )
                                        }
                                        options={districtOptions}
                                        placeholder={t('All Districts')}
                                        searchPlaceholder={t(
                                            'Search districts…',
                                        )}
                                    />
                                    <OptionMultiSelect
                                        value={filters.unit_ids}
                                        onValueChange={(value) =>
                                            setArrayFilter('unit_ids', value)
                                        }
                                        options={unitOptions}
                                        placeholder={t('All Units')}
                                        searchPlaceholder={t('Search units…')}
                                    />
                                    <OptionMultiSelect
                                        value={filters.genders}
                                        onValueChange={(value) =>
                                            setArrayFilter('genders', value)
                                        }
                                        options={genderOptions}
                                        placeholder={t('All Genders')}
                                    />
                                    <OptionMultiSelect
                                        value={filters.player_categories}
                                        onValueChange={(value) =>
                                            setArrayFilter(
                                                'player_categories',
                                                value,
                                            )
                                        }
                                        options={playerCategoryOptions}
                                        placeholder={t('All Player Categories')}
                                    />
                                    <OptionMultiSelect
                                        value={filters.player_levels}
                                        onValueChange={(value) =>
                                            setArrayFilter(
                                                'player_levels',
                                                value,
                                            )
                                        }
                                        options={playerLevelOptions}
                                        placeholder={t('All Player Levels')}
                                    />
                                    <OptionMultiSelect
                                        value={filters.statuses}
                                        onValueChange={(value) =>
                                            setArrayFilter('statuses', value)
                                        }
                                        options={statusOptions}
                                        placeholder={t('All Statuses')}
                                    />
                                </div>

                                <div className="space-y-3">
                                    <h3 className="text-xs font-semibold text-muted-foreground uppercase">
                                        {t('Tournament')}
                                    </h3>
                                    <OptionMultiSelect
                                        value={
                                            filters.venue ? [filters.venue] : []
                                        }
                                        onValueChange={(value) =>
                                            setFilter(
                                                'venue',
                                                value.at(-1) ?? '',
                                            )
                                        }
                                        options={venueOptions}
                                        placeholder={t('All Venues')}
                                        searchPlaceholder={t('Search venues…')}
                                    />
                                    <Input
                                        value={filters.tournament_name}
                                        onChange={(event) =>
                                            setFilter(
                                                'tournament_name',
                                                event.target.value,
                                            )
                                        }
                                        placeholder={t('Tournament name')}
                                        className="h-9"
                                    />
                                    <div className="grid grid-cols-2 gap-2">
                                        <Input
                                            type="date"
                                            value={filters.date_from}
                                            onChange={(event) =>
                                                setFilter(
                                                    'date_from',
                                                    event.target.value,
                                                )
                                            }
                                            className="h-9"
                                        />
                                        <Input
                                            type="date"
                                            value={filters.date_to}
                                            onChange={(event) =>
                                                setFilter(
                                                    'date_to',
                                                    event.target.value,
                                                )
                                            }
                                            className="h-9"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <h3 className="text-xs font-semibold text-muted-foreground uppercase">
                                        {t('Event')}
                                    </h3>
                                    <OptionMultiSelect
                                        value={filters.disciplines}
                                        onValueChange={(value) =>
                                            setArrayFilter('disciplines', value)
                                        }
                                        options={disciplineOptions}
                                        placeholder={t('All Disciplines')}
                                        searchPlaceholder={t(
                                            'Search disciplines…',
                                        )}
                                    />
                                    <OptionMultiSelect
                                        value={filters.weight_categories}
                                        onValueChange={(value) =>
                                            setArrayFilter(
                                                'weight_categories',
                                                value,
                                            )
                                        }
                                        options={weightCategoryOptions}
                                        placeholder={t('All Weight Categories')}
                                        searchPlaceholder={t(
                                            'Search weight categories…',
                                        )}
                                    />
                                    <OptionMultiSelect
                                        value={filters.event_gender_classes}
                                        onValueChange={(value) =>
                                            setArrayFilter(
                                                'event_gender_classes',
                                                value,
                                            )
                                        }
                                        options={eventGenderClassOptions}
                                        placeholder={t(
                                            'All Event Gender Classes',
                                        )}
                                    />
                                </div>

                                <div className="space-y-3">
                                    <h3 className="text-xs font-semibold text-muted-foreground uppercase">
                                        {t('Result & Benefit')}
                                    </h3>
                                    <div className="grid grid-cols-2 gap-2">
                                        <Input
                                            type="number"
                                            min={1}
                                            value={filters.position_from}
                                            onChange={(event) =>
                                                setFilter(
                                                    'position_from',
                                                    event.target.value,
                                                )
                                            }
                                            placeholder={t('Position from')}
                                            className="h-9"
                                        />
                                        <Input
                                            type="number"
                                            min={1}
                                            value={filters.position_to}
                                            onChange={(event) =>
                                                setFilter(
                                                    'position_to',
                                                    event.target.value,
                                                )
                                            }
                                            placeholder={t('Position to')}
                                            className="h-9"
                                        />
                                    </div>
                                    <OptionList
                                        options={[
                                            {
                                                value: '1',
                                                label: t('With remarks'),
                                            },
                                            {
                                                value: '0',
                                                label: t('Without remarks'),
                                            },
                                        ]}
                                        value={filters.has_remarks}
                                        onSelect={(value) =>
                                            setFilter(
                                                'has_remarks',
                                                value ?? ALL,
                                            )
                                        }
                                    />
                                    <OptionMultiSelect
                                        value={filters.benefit_types}
                                        onValueChange={(value) =>
                                            setArrayFilter(
                                                'benefit_types',
                                                value,
                                            )
                                        }
                                        options={benefitTypeOptions}
                                        placeholder={t('All Benefits')}
                                    />
                                    <div className="grid grid-cols-2 gap-2">
                                        <Input
                                            type="date"
                                            value={filters.benefit_date_from}
                                            onChange={(event) =>
                                                setFilter(
                                                    'benefit_date_from',
                                                    event.target.value,
                                                )
                                            }
                                            className="h-9"
                                        />
                                        <Input
                                            type="date"
                                            value={filters.benefit_date_to}
                                            onChange={(event) =>
                                                setFilter(
                                                    'benefit_date_to',
                                                    event.target.value,
                                                )
                                            }
                                            className="h-9"
                                        />
                                    </div>
                                    <Input
                                        value={filters.order_reference}
                                        onChange={(event) =>
                                            setFilter(
                                                'order_reference',
                                                event.target.value,
                                            )
                                        }
                                        placeholder={t('Order reference')}
                                        className="h-9"
                                    />
                                </div>
                            </div>
                        )}

                        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
                            {tab === 'tally' && (
                                <div className="inline-flex h-9 rounded-md border bg-background p-0.5">
                                    {(
                                        [
                                            ['tier', t('By Tier')],
                                            ['team', t('By Team Events')],
                                        ] as const
                                    ).map(([value, label]) => (
                                        <button
                                            key={value}
                                            type="button"
                                            onClick={() => {
                                                setTallyMode(value);

                                                if (value === 'tier') {
                                                    setFilters((prev) => ({
                                                        ...prev,
                                                        event_types: [],
                                                    }));
                                                }
                                            }}
                                            className={[
                                                'rounded px-3 text-xs font-medium transition-colors',
                                                tallyMode === value
                                                    ? 'bg-primary text-primary-foreground shadow-sm'
                                                    : 'text-muted-foreground hover:text-foreground',
                                            ].join(' ')}
                                        >
                                            {label}
                                        </button>
                                    ))}
                                </div>
                            )}

                            {tab === 'detail' &&
                                detailData !== null &&
                                detailData.medal_total > 0 && (
                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                                        {(
                                            [
                                                {
                                                    type: 'GOLD',
                                                    emoji: '🥇',
                                                    cls: 'text-yellow-600 dark:text-yellow-400',
                                                },
                                                {
                                                    type: 'SILVER',
                                                    emoji: '🥈',
                                                    cls: 'text-slate-500 dark:text-slate-300',
                                                },
                                                {
                                                    type: 'BRONZE',
                                                    emoji: '🥉',
                                                    cls: 'text-orange-600 dark:text-orange-400',
                                                },
                                                {
                                                    type: 'MERIT',
                                                    emoji: '🏅',
                                                    cls: 'text-blue-500 dark:text-blue-400',
                                                },
                                            ] as const
                                        ).map(({ type, emoji, cls }) =>
                                            detailData.medal_counts[type] >
                                            0 ? (
                                                <span
                                                    key={type}
                                                    className={`inline-flex items-center gap-1 font-semibold ${cls}`}
                                                >
                                                    <span>{emoji}</span>
                                                    <span>
                                                        {
                                                            detailData
                                                                .medal_counts[
                                                                type
                                                            ]
                                                        }
                                                    </span>
                                                </span>
                                            ) : null,
                                        )}
                                        <span className="text-muted-foreground">
                                            {t('Total')}:{' '}
                                            <strong className="text-foreground">
                                                {detailData.medal_total}
                                            </strong>
                                        </span>
                                    </div>
                                )}

                            {tab === 'tally' &&
                                pivotRows !== null &&
                                pivotRows.length > 0 && (
                                    <div className="flex items-center gap-3 text-xs">
                                        <span className="text-muted-foreground">
                                            {t('Calculated total')}
                                        </span>
                                        <CountCell
                                            value={grandTotal ?? 0}
                                            strong
                                        />
                                        {displayOnlyTotal !== null &&
                                            displayOnlyTotal > 0 && (
                                                <>
                                                    <span className="text-muted-foreground">
                                                        {t('Display only')}
                                                    </span>
                                                    <DisplayOnlyCell
                                                        value={displayOnlyTotal}
                                                    />
                                                </>
                                            )}
                                    </div>
                                )}
                        </div>
                    </>
                }
                footer={
                    tab === 'detail' ? (
                        detailData && (
                            <ListingPagination
                                paginator={detailData}
                                itemLabel="player rows"
                                rowsPerPage={perPage}
                                onPageChange={setPage}
                                onRowsPerPageChange={setPerPage}
                            />
                        )
                    ) : (
                        <p className="shrink-0 text-xs text-muted-foreground">
                            {t(
                                'Display-only medals are visible for review but excluded from calculated medal totals.',
                            )}
                        </p>
                    )
                }
            >
                {isLoading ? (
                    <TableSkeleton />
                ) : isEmpty ? (
                    <p className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
                        {t('No data.')}
                    </p>
                ) : tab === 'tally' ? (
                    pivotRows && (
                        <ListingTable minWidth={900}>
                            <colgroup>
                                <col style={{ width: 44 }} />
                                <col />
                                {Array.from({ length: 6 }, (_, i) => (
                                    <col key={i} style={{ width: '11%' }} />
                                ))}
                            </colgroup>
                            <TableHeader className="sticky top-0 z-20">
                                <TableRow>
                                    <SerialHead />
                                    <TableHead className={listingHeadCellClass}>
                                        {t('Tier')}
                                    </TableHead>
                                    {MEDAL_TYPES.map((medal) => (
                                        <TableHead
                                            key={medal}
                                            className={cn(
                                                listingHeadCellClass,
                                                'text-center',
                                            )}
                                        >
                                            <MedalBadge type={medal} />
                                        </TableHead>
                                    ))}
                                    <TableHead
                                        className={cn(
                                            listingHeadCellClass,
                                            'text-center',
                                        )}
                                    >
                                        {t('Calculated')}
                                    </TableHead>
                                    <TableHead
                                        className={cn(
                                            listingHeadCellClass,
                                            'text-center',
                                        )}
                                    >
                                        {t('Display only')}
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {tierRows.map((row, index) => {
                                    const total =
                                        row.GOLD +
                                        row.SILVER +
                                        row.BRONZE +
                                        row.MERIT;

                                    return (
                                        <TableRow
                                            key={row.tier.code}
                                            className="cursor-pointer"
                                            onClick={() => {
                                                const tierId = tiers.find(
                                                    (ti) =>
                                                        ti.code ===
                                                        row.tier.code,
                                                )?.id;

                                                setFilters((prev) => ({
                                                    ...prev,
                                                    tier_ids: tierId
                                                        ? [String(tierId)]
                                                        : [],
                                                    event_types: isTeamPivot
                                                        ? ['team']
                                                        : [],
                                                }));

                                                setTab('detail');
                                            }}
                                        >
                                            <SerialCell number={index + 1} />
                                            <ListingCell>
                                                <div className="font-medium">
                                                    {row.tier.label}
                                                </div>
                                                <div className="text-xs text-muted-foreground">
                                                    {row.tier.code}
                                                </div>
                                            </ListingCell>
                                            <ListingCell className="text-center">
                                                <CountCell value={row.GOLD} />
                                            </ListingCell>
                                            <ListingCell className="text-center">
                                                <CountCell value={row.SILVER} />
                                            </ListingCell>
                                            <ListingCell className="text-center">
                                                <CountCell value={row.BRONZE} />
                                            </ListingCell>
                                            <ListingCell className="text-center">
                                                <CountCell value={row.MERIT} />
                                            </ListingCell>
                                            <ListingCell className="text-center">
                                                <CountCell
                                                    value={total}
                                                    strong={total > 0}
                                                />
                                            </ListingCell>
                                            <ListingCell className="text-center">
                                                <DisplayOnlyCell
                                                    value={row.display_only}
                                                />
                                            </ListingCell>
                                        </TableRow>
                                    );
                                })}
                                {pivotRows.length > 1 && (
                                    <TableRow className="border-t-2 bg-muted/40 font-bold">
                                        <ListingCell />
                                        <ListingCell>{t('Total')}</ListingCell>
                                        <ListingCell className="text-center">
                                            <CountCell
                                                value={pivotRows.reduce(
                                                    (a, r) => a + r.GOLD,
                                                    0,
                                                )}
                                            />
                                        </ListingCell>
                                        <ListingCell className="text-center">
                                            <CountCell
                                                value={pivotRows.reduce(
                                                    (a, r) => a + r.SILVER,
                                                    0,
                                                )}
                                            />
                                        </ListingCell>
                                        <ListingCell className="text-center">
                                            <CountCell
                                                value={pivotRows.reduce(
                                                    (a, r) => a + r.BRONZE,
                                                    0,
                                                )}
                                            />
                                        </ListingCell>
                                        <ListingCell className="text-center">
                                            <CountCell
                                                value={pivotRows.reduce(
                                                    (a, r) => a + r.MERIT,
                                                    0,
                                                )}
                                            />
                                        </ListingCell>
                                        <ListingCell className="text-center">
                                            <CountCell
                                                value={grandTotal ?? 0}
                                                strong
                                            />
                                        </ListingCell>
                                        <ListingCell className="text-center">
                                            <DisplayOnlyCell
                                                value={displayOnlyTotal ?? 0}
                                            />
                                        </ListingCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </ListingTable>
                    )
                ) : (
                    detailData && (
                        <ListingTable minWidth={1300}>
                            <colgroup>
                                <col style={{ width: 44 }} />
                                <col style={{ width: 92 }} />
                                <col />
                                <col style={{ width: '9%' }} />
                                <col style={{ width: '11%' }} />
                                <col style={{ width: '10%' }} />
                                <col style={{ width: '17%' }} />
                                <col style={{ width: '19%' }} />
                                <col style={{ width: 88 }} />
                            </colgroup>
                            <TableHeader className="sticky top-0 z-20">
                                <TableRow>
                                    <SerialHead />
                                    <TableHead className={listingHeadCellClass}>
                                        {t('Medal')}
                                    </TableHead>
                                    <TableHead className={listingHeadCellClass}>
                                        {t('Athlete')}
                                    </TableHead>
                                    <TableHead className={listingHeadCellClass}>
                                        {t('Rank')}
                                    </TableHead>
                                    <TableHead className={listingHeadCellClass}>
                                        {t('Posting')}
                                    </TableHead>
                                    <TableHead className={listingHeadCellClass}>
                                        {t('Sport')}
                                    </TableHead>
                                    <TableHead className={listingHeadCellClass}>
                                        {t('Event / Weight')}
                                    </TableHead>
                                    <TableHead className={listingHeadCellClass}>
                                        {t('Tournament')}
                                    </TableHead>
                                    <TableHead className={listingHeadCellClass}>
                                        {t('Session')}
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {(() => {
                                    let medalSerial =
                                        (detailData.from ?? 1) - 1;
                                    let previousMedalKey = '';
                                    let previousTierLabel = '';

                                    return detailData.data.flatMap(
                                        (row, idx) => {
                                            const rows: React.ReactNode[] = [];
                                            const tierLabel =
                                                row.tournament.tier_label ??
                                                t('Other');
                                            const isTeam =
                                                isTeamEventMedal(row);
                                            const medalKey = isTeam
                                                ? `team:${teamEventGroupKey(row)}`
                                                : `individual:${row.id}:${row.member.id ?? idx}`;
                                            const startsMedal =
                                                medalKey !== previousMedalKey;
                                            const startsTier =
                                                tierLabel !== previousTierLabel;

                                            if (startsTier) {
                                                previousTierLabel = tierLabel;
                                                rows.push(
                                                    <TableRow
                                                        key={`tier-${tierLabel}-${idx}`}
                                                        className="bg-muted/60"
                                                    >
                                                        <ListingCell
                                                            colSpan={9}
                                                            className="py-2 text-center text-xs font-bold tracking-wide text-foreground uppercase"
                                                        >
                                                            {tierLabel}
                                                        </ListingCell>
                                                    </TableRow>,
                                                );
                                            }

                                            if (startsMedal) {
                                                medalSerial++;
                                                previousMedalKey = medalKey;
                                            }

                                            let teamRowSpan = 1;

                                            if (isTeam && startsMedal) {
                                                for (
                                                    let nextIndex = idx + 1;
                                                    nextIndex <
                                                    detailData.data.length;
                                                    nextIndex++
                                                ) {
                                                    const nextRow =
                                                        detailData.data[
                                                            nextIndex
                                                        ];

                                                    if (
                                                        !isTeamEventMedal(
                                                            nextRow,
                                                        ) ||
                                                        `team:${teamEventGroupKey(nextRow)}` !==
                                                            medalKey
                                                    ) {
                                                        break;
                                                    }

                                                    teamRowSpan++;
                                                }
                                            }

                                            rows.push(
                                                <TableRow
                                                    key={`${row.id}-${row.member.id}-${idx}`}
                                                    className={[
                                                        'cursor-pointer',
                                                        isTeam
                                                            ? 'bg-muted/10'
                                                            : '',
                                                    ].join(' ')}
                                                    onClick={() => {
                                                        setSelectedRow(row);
                                                        setModalOpen(true);
                                                    }}
                                                >
                                                    {(!isTeam ||
                                                        startsMedal) && (
                                                        <ListingCell
                                                            rowSpan={
                                                                isTeam
                                                                    ? teamRowSpan
                                                                    : undefined
                                                            }
                                                            className="text-center align-middle font-mono text-xs text-muted-foreground"
                                                        >
                                                            {medalSerial}
                                                        </ListingCell>
                                                    )}
                                                    {(!isTeam ||
                                                        startsMedal) && (
                                                        <ListingCell
                                                            rowSpan={
                                                                isTeam
                                                                    ? teamRowSpan
                                                                    : undefined
                                                            }
                                                            className="align-middle"
                                                        >
                                                            <div className="flex flex-wrap items-center gap-1.5">
                                                                <MedalBadge
                                                                    type={
                                                                        row.medal_type
                                                                    }
                                                                />
                                                            </div>
                                                        </ListingCell>
                                                    )}
                                                    <ListingCell>
                                                        <div className="truncate font-medium">
                                                            {
                                                                row.member
                                                                    .full_name
                                                            }
                                                        </div>
                                                        <div className="mt-0.5 text-xs text-muted-foreground">
                                                            {row.member.pno ??
                                                                '—'}
                                                        </div>
                                                    </ListingCell>
                                                    <ListingCell className="text-sm">
                                                        {row.member.rank
                                                            ? resolveRankLabel(
                                                                  row.member
                                                                      .rank,
                                                                  ranks,
                                                                  locale,
                                                              )
                                                            : '—'}
                                                    </ListingCell>
                                                    <ListingCell className="text-sm">
                                                        {row.member.unit_name ??
                                                            '—'}
                                                    </ListingCell>
                                                    {(!isTeam ||
                                                        startsMedal) && (
                                                        <ListingCell
                                                            rowSpan={
                                                                isTeam
                                                                    ? teamRowSpan
                                                                    : undefined
                                                            }
                                                            className="align-middle"
                                                        >
                                                            <div className="truncate text-sm font-medium">
                                                                {row.sport.name}
                                                            </div>
                                                        </ListingCell>
                                                    )}
                                                    {(!isTeam ||
                                                        startsMedal) && (
                                                        <ListingCell
                                                            rowSpan={
                                                                isTeam
                                                                    ? teamRowSpan
                                                                    : undefined
                                                            }
                                                            className="align-middle"
                                                        >
                                                            <div className="flex flex-wrap items-center gap-1.5 text-sm font-medium">
                                                                <span className="truncate">
                                                                    {
                                                                        row
                                                                            .event
                                                                            .name
                                                                    }
                                                                </span>
                                                                {isTeam && (
                                                                    <Badge
                                                                        variant="outline"
                                                                        className="text-[11px]"
                                                                    >
                                                                        {t(
                                                                            'Team',
                                                                        )}
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                            {row.event
                                                                .weight_category && (
                                                                <div className="mt-0.5 truncate text-xs text-muted-foreground">
                                                                    {
                                                                        row
                                                                            .event
                                                                            .weight_category
                                                                    }
                                                                </div>
                                                            )}
                                                        </ListingCell>
                                                    )}
                                                    {(!isTeam ||
                                                        startsMedal) && (
                                                        <ListingCell
                                                            rowSpan={
                                                                isTeam
                                                                    ? teamRowSpan
                                                                    : undefined
                                                            }
                                                            className="align-middle"
                                                        >
                                                            <div className="truncate text-sm font-medium">
                                                                {
                                                                    row
                                                                        .tournament
                                                                        .name
                                                                }
                                                            </div>
                                                            {row.tournament
                                                                .date_from && (
                                                                <div className="text-xs text-muted-foreground">
                                                                    {formatDate(
                                                                        row
                                                                            .tournament
                                                                            .date_from,
                                                                    )}
                                                                </div>
                                                            )}
                                                        </ListingCell>
                                                    )}
                                                    {(!isTeam ||
                                                        startsMedal) && (
                                                        <ListingCell
                                                            rowSpan={
                                                                isTeam
                                                                    ? teamRowSpan
                                                                    : undefined
                                                            }
                                                            className="align-middle text-sm text-muted-foreground"
                                                        >
                                                            {row.session_name ??
                                                                '—'}
                                                        </ListingCell>
                                                    )}
                                                </TableRow>,
                                            );

                                            return rows;
                                        },
                                    );
                                })()}
                            </TableBody>
                        </ListingTable>
                    )
                )}
            </ListingLayout>

            <MedalDetailDialog
                row={selectedRow}
                open={modalOpen}
                onOpenChange={setModalOpen}
                ranks={ranks}
            />
        </>
    );
}
