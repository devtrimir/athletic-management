import {
    Head,
    Link,
    router,
    setLayoutProps,
    useForm,
    usePage,
} from '@inertiajs/react';
import {
    ArrowLeft,
    CalendarDays,
    FileDown,
    Dumbbell,
    Eye,
    Info,
    MapPin,
    Medal,
    Pencil,
    Plus,
    Printer,
    Trash2,
    Trophy,
    Users,
    X,
} from 'lucide-react';
import { Fragment, useState } from 'react';
import { toast } from 'sonner';
import {
    destroy as destroyEvent,
    show as showEvent,
} from '@/actions/App/Http/Controllers/EventController';
import {
    destroy as destroyTournament,
    edit as editTournament,
    index as tournamentsIndex,
    show as showTournament,
} from '@/actions/App/Http/Controllers/TournamentController';
import {
    eventsReport,
    eventsExport,
} from '@/actions/App/Http/Controllers/TournamentExportController';
import { events as tournamentEvents } from '@/actions/App/Http/Controllers/TournamentProfileTabController';
import { ConfirmationDialog } from '@/components/confirmation-dialog';
import {
    FilterPill,
    OptionList,
    SearchableOptionList,
    TextFilterPill,
} from '@/components/data-table/filter-pill';
import {
    SerialCell,
    SerialHead,
} from '@/components/data-table/table-primitives';
import { AddEventDialog } from '@/components/events/form/add-event-dialog';
import { EditEventDialog } from '@/components/events/form/edit-event-dialog';
import type { EventVariant } from '@/components/events/form/types';
import Heading from '@/components/heading';
import { PointsUpdatesListener } from '@/components/points/points-updates-listener';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate, formatDateRange } from '@/lib/dates';
import { GENDER_CLASSES, genderClassLabel } from '@/lib/events';
import { openInNewTab } from '@/lib/open-in-new-tab';
import type { RankOption } from '@/lib/ranks';
import { resolveRankLabel } from '@/lib/ranks';

type Tournament = {
    id: number;
    name: string;
    venue: string | null;
    date_from: string | null;
    date_to: string | null;
    raw_date_text: string | null;
    created_at: string | null;
    events_count: number;
    participants_count: number;
    teams_count: number;
    medals_count: number;
    session: { id: number; name: string } | null;
    tier: { id: number; code: string; label: string } | null;
    game_level?: {
        id: number;
        name: string | null;
        version: number | null;
    } | null;
    sport: { id: number; name: string } | null;
};

type EventMedalCounts = {
    gold: number;
    silver: number;
    bronze: number;
    merit: number;
};

type EventParticipantPreviewPlayer = {
    id: number;
    participation_id?: string;
    full_name: string;
    pno: string | null;
    rank?: string | null;
    posting_location?: string | null;
    sport_profile?: {
        sport_event: string | null;
        role: string | null;
        position: string | null;
    } | null;
    medals_by_type?: EventMedalCounts;
};

type EventRow = {
    id: number;
    name: string;
    discipline: string | null;
    weight_category: string | null;
    gender_class: string;
    sport_event_variant_id: number | null;
    event_type: 'individual' | 'team';
    participants_required: number | null;
    event_source: 'manual' | 'official' | 'provisional';
    provisional_reason: string | null;
    participations_count: number;
    can_update_structure: boolean;
    teams_count: number;
    medals_count: number;
    medals_by_type: EventMedalCounts;
    single_participant: {
        id: number;
        participation_id?: string;
        full_name: string;
        pno: string | null;
        rank?: string | null;
        sport_profile?: EventParticipantPreviewPlayer['sport_profile'];
        medals_by_type?: EventMedalCounts;
    } | null;
    participant_previews: {
        players: EventParticipantPreviewPlayer[];
        more_players: EventParticipantPreviewPlayer[];
        total_players: number;
    };
    sport: { id: number; name: string } | null;
};

type Sport = { id: number; name: string };
type EventFilters = {
    q?: string | null;
    sport_id?: string | null;
    gender?: string | null;
    participation_status?: string | null;
    event_type?: 'individual' | 'team' | null;
    print_orientation?: PrintOrientation | null;
    report_type?: 'detail' | 'summary' | 'medal_log' | 'sport_medal_log' | null;
};

type PrintOrientation = 'landscape' | 'portrait';

type EventSummarySport = {
    id: number;
    name: string;
    events_count: number;
    participants_count: number;
};

type EventSummary = {
    sports: EventSummarySport[];
    team_events: number;
    individual_events: number;
    team_medals: number;
    individual_medals: number;
    medal_counts: {
        GOLD: number;
        SILVER: number;
        BRONZE: number;
        MERIT: number;
    };
    total_events: number;
};

const EMPTY_EVENT_SUMMARY: EventSummary = {
    sports: [],
    team_events: 0,
    individual_events: 0,
    team_medals: 0,
    individual_medals: 0,
    medal_counts: {
        GOLD: 0,
        SILVER: 0,
        BRONZE: 0,
        MERIT: 0,
    },
    total_events: 0,
};

const ZERO_MEDAL_COUNTS: EventMedalCounts = {
    gold: 0,
    silver: 0,
    bronze: 0,
    merit: 0,
};

function medalCountTotal(medals?: EventMedalCounts | null): number {
    return (
        (medals?.gold ?? 0) +
        (medals?.silver ?? 0) +
        (medals?.bronze ?? 0) +
        (medals?.merit ?? 0)
    );
}

function sanitizeEventDetail(value?: string | null): string {
    return (value ?? '').trim().replace(/\s+/g, ' ');
}

function eventSubtitle(
    event: EventRow,
    t: (key: string) => string,
): { title: string; fallbackName?: string } {
    const name = sanitizeEventDetail(event.name);
    const weight = sanitizeEventDetail(event.weight_category);

    // `discipline` is a broad sport-category tag (e.g. "team", "swim",
    // "track") shared by every event under that sport — never a specific
    // event label — so it must never stand in for the event's own name.
    // `weight_category` is the one exception: for weight-class sports
    // (combat/weightlifting) it's the more useful primary label, with the
    // actual event name kept visible underneath.
    if (event.event_source === 'official' && weight) {
        return { title: weight, fallbackName: name || undefined };
    }

    return { title: name || t('Event') };
}

function eventBadgeClass(kind: 'sport' | 'class' | 'count' | 'detail'): string {
    const base =
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium';

    switch (kind) {
        case 'sport':
            return `${base} border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-300`;
        case 'class':
            return `${base} border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300`;
        case 'count':
            return `${base} border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300`;
        case 'detail':
            return `${base} border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300`;
    }
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
export default function TournamentsShow({
    tournament,
    eventSummary,
    event_summary,
    activeTab,
    sports,
    eventVariants = [],
    eventFilters = {},
    events,
    ranks = [],
}: {
    tournament: Tournament;
    eventSummary?: EventSummary;
    event_summary?: EventSummary;
    activeTab: 'overview' | 'events';
    sports: Sport[];
    eventVariants?: EventVariant[];
    eventFilters?: EventFilters;
    events?: EventRow[];
    ranks?: RankOption[];
}) {
    const { t } = useTranslation();
    const page = usePage();
    const locale = (page.props.locale as string) || 'en';

    const [addEventOpen, setAddEventOpen] = useState(false);
    const [editingEvent, setEditingEvent] = useState<EventRow | null>(null);
    const [deletingEvent, setDeletingEvent] = useState<EventRow | null>(null);
    const [deleteTournamentOpen, setDeleteTournamentOpen] = useState(false);
    const [eventReportOrientation, setEventReportOrientation] =
        useState<PrintOrientation>('landscape');

    const { delete: deleteEventForm, processing: deletingEventProcessing } =
        useForm({});
    const {
        delete: deleteTournamentForm,
        processing: deletingTournamentProcessing,
    } = useForm({});
    const summary = eventSummary ?? event_summary ?? EMPTY_EVENT_SUMMARY;
    const addedVariantIds = (events ?? [])
        .map((event) => event.sport_event_variant_id)
        .filter((id) => id !== null);

    function handleDeleteEvent() {
        if (!deletingEvent) {
            return;
        }

        deleteEventForm(
            destroyEvent.url({
                tournament: tournament.id,
                event: deletingEvent.id,
            }),
            {
                onSuccess: () => setDeletingEvent(null),
            },
        );
    }

    function handleDeleteTournament() {
        deleteTournamentForm(destroyTournament.url(tournament.id), {
            onSuccess: () => setDeleteTournamentOpen(false),
        });
    }

    const currentQuery = Object.fromEntries(
        new URLSearchParams(page.url.split('?')[1] ?? ''),
    );

    function tournamentContextQuery(): Record<string, string> {
        const eventFilterKeys = new Set([
            'filter[q]',
            'filter[sport_id]',
            'filter[gender]',
            'filter[participation_status]',
            'filter[event_type]',
            'filter[print_orientation]',
            'filter[report_type]',
        ]);

        return Object.fromEntries(
            Object.entries(currentQuery).filter(
                ([key]) => !eventFilterKeys.has(key),
            ),
        );
    }

    function buildEventFilterQuery(
        overrides: Partial<EventFilters> = {},
    ): Record<string, string> {
        const merged: EventFilters = {
            q: overrides.q ?? eventFilters.q ?? null,
            sport_id: overrides.sport_id ?? eventFilters.sport_id ?? null,
            gender: overrides.gender ?? eventFilters.gender ?? null,
            participation_status:
                overrides.participation_status ??
                eventFilters.participation_status ??
                null,
            event_type: overrides.event_type ?? eventFilters.event_type ?? null,
            print_orientation: overrides.print_orientation ?? null,
            report_type: overrides.report_type ?? null,
        };
        const query: Record<string, string> = tournamentContextQuery();

        for (const [key, value] of Object.entries(merged)) {
            if (value) {
                query[`filter[${key}]`] = String(value);
            }
        }

        return query;
    }

    function applyEventFilters(patch: Partial<EventFilters>) {
        const query = buildEventFilterQuery(patch);
        router.get(tournamentEvents.url(tournament.id), query, {
            preserveScroll: true,
            preserveState: true,
            replace: true,
        });
    }

    function clearEventFilters() {
        router.get(
            tournamentEvents.url(tournament.id),
            tournamentContextQuery(),
            {
                preserveScroll: true,
                preserveState: true,
                replace: true,
            },
        );
    }

    function handleEventsReportPrint(
        reportType: 'detail' | 'summary' | 'medal_log' | 'sport_medal_log',
    ) {
        const url = eventsReport.url(tournament.id, {
            query:
                reportType === 'detail'
                    ? buildEventFilterQuery({
                          print_orientation: eventReportOrientation,
                      })
                    : buildEventFilterQuery({
                          report_type: reportType,
                          print_orientation: eventReportOrientation,
                      }),
        });

        openInNewTab(url);
    }

    function handleEventsReportExport(reportType: 'detail' | 'summary') {
        const url = eventsExport.url(tournament.id, {
            query: buildEventFilterQuery({ report_type: reportType }),
        });

        window.location.assign(url);
    }

    setLayoutProps({
        breadcrumbs: [
            { title: t('Tournaments'), href: tournamentsIndex.url() },
            { title: tournament.name },
        ],
    });

    function parseDateValue(value: string | null): Date | null {
        if (!value) {
            return null;
        }

        if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
            const [year, month, day] = value.split('-').map(Number);
            const date = new Date(year, month - 1, day);

            return Number.isNaN(date.getTime()) ? null : date;
        }

        const date = new Date(value);

        return Number.isNaN(date.getTime()) ? null : date;
    }

    function dateRange(): string {
        return formatDateRange(tournament.date_from, tournament.date_to);
    }

    function tournamentStatus(): string {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const from = parseDateValue(tournament.date_from);
        const to = parseDateValue(tournament.date_to) ?? from;

        if (!from && !to) {
            return t('Date pending');
        }

        if (from && today < from) {
            return t('Upcoming');
        }

        if (to && today > to) {
            return t('Completed');
        }

        return t('Ongoing');
    }

    const overviewCards = [
        {
            label: t('Events'),
            value: tournament.events_count,
            icon: Trophy,
            className:
                'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-200',
        },
        {
            label: t('Participants'),
            value: tournament.participants_count,
            icon: Users,
            className:
                'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200',
        },
        {
            label: t('Teams'),
            value: tournament.teams_count,
            icon: Dumbbell,
            className:
                'border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-200',
        },
        {
            label: t('Medals'),
            value: tournament.medals_count,
            icon: Medal,
            className:
                'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200',
        },
    ];
    const headerMetaCards = [
        {
            label: t('Schedule'),
            value: dateRange(),
            icon: CalendarDays,
        },
        {
            label: t('Venue'),
            value: tournament.venue ?? '—',
            icon: MapPin,
        },
        {
            label: t('Session'),
            value: tournament.session?.name ?? '—',
            icon: Trophy,
        },
        {
            label: t('Tier'),
            value: tournament.tier?.label ?? '—',
            icon: Info,
        },
        {
            label: t('Game level'),
            value: tournament.game_level?.name
                ? `${tournament.game_level.name}${tournament.game_level.version ? ` · v${tournament.game_level.version}` : ''}`
                : t('No game level set'),
            icon: Medal,
        },
        ...(tournament.sport
            ? [
                  {
                      label: t('Sport'),
                      value: tournament.sport.name,
                      icon: Dumbbell,
                  },
              ]
            : []),
    ];
    const compactSports = Array.from(
        summary.sports
            .reduce((sports, sport) => {
                const existing = sports.get(sport.id);

                if (existing) {
                    existing.events_count += sport.events_count;
                    existing.participants_count += sport.participants_count;

                    return sports;
                }

                sports.set(sport.id, { ...sport });

                return sports;
            }, new Map<number, EventSummarySport>())
            .values(),
    ).sort(
        (left, right) =>
            right.participants_count - left.participants_count ||
            right.events_count - left.events_count ||
            left.name.localeCompare(right.name),
    );
    const eventOverviewCards = [
        {
            label: t('Events'),
            value: summary.total_events,
            icon: Trophy,
        },
        {
            label: t('Sports'),
            value: summary.sports.length,
            icon: Dumbbell,
        },
        {
            label: t('Medals'),
            value:
                summary.medal_counts.GOLD +
                summary.medal_counts.SILVER +
                summary.medal_counts.BRONZE +
                summary.medal_counts.MERIT,
            icon: Medal,
        },
        {
            label: t('Individual medals'),
            value: summary.individual_medals,
            icon: Medal,
        },
        {
            label: t('Team medals'),
            value: summary.team_medals,
            icon: Medal,
        },
        {
            label: t('Individual events'),
            value: summary.individual_events,
            icon: Users,
        },
        {
            label: t('Team events'),
            value: summary.team_events,
            icon: Users,
        },
    ];
    const supportingDetails = [
        {
            label: t('Date from'),
            value: formatDate(tournament.date_from, '—'),
        },
        {
            label: t('Date to'),
            value: formatDate(tournament.date_to, '—'),
        },
        {
            label: t('Created'),
            value: (
                <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5 text-muted-foreground" />
                    {formatDate(tournament.created_at, '—')}
                </span>
            ),
        },
        {
            label: t('Raw date text'),
            value: tournament.raw_date_text,
        },
    ];
    const snapshotItems = [
        ...headerMetaCards.map((item) => ({
            label: item.label,
            value: item.value,
        })),
        ...supportingDetails,
    ];
    const medalPositionItems = [
        {
            label: t('Gold'),
            value:
                Object.entries(summary.medal_counts).find(
                    ([type]) => type.toLowerCase() === 'gold',
                )?.[1] ?? 0,
        },
        {
            label: t('Silver'),
            value:
                Object.entries(summary.medal_counts).find(
                    ([type]) => type.toLowerCase() === 'silver',
                )?.[1] ?? 0,
        },
        {
            label: t('Bronze'),
            value:
                Object.entries(summary.medal_counts).find(
                    ([type]) => type.toLowerCase() === 'bronze',
                )?.[1] ?? 0,
        },
        {
            label: t('Merit'),
            value:
                Object.entries(summary.medal_counts).find(
                    ([type]) => type.toLowerCase() === 'merit',
                )?.[1] ?? 0,
        },
    ];
    const hasEventFilters = !!(
        eventFilters.q ||
        eventFilters.sport_id ||
        eventFilters.gender ||
        eventFilters.participation_status ||
        eventFilters.event_type
    );
    const eventTableColSpan = 15;
    const eventGroups = Array.from(
        (events ?? [])
            .reduce(
                (groups, event) => {
                    const sportKey = event.sport
                        ? String(event.sport.id)
                        : 'unknown';
                    const medals = event.medals_by_type ?? {
                        gold: 0,
                        silver: 0,
                        bronze: 0,
                        merit: 0,
                    };

                    if (!groups.has(sportKey)) {
                        groups.set(sportKey, {
                            sportKey,
                            sportName: event.sport?.name ?? t('Unknown sport'),
                            events: [],
                            totalMedals: 0,
                            goldMedals: 0,
                            silverMedals: 0,
                            bronzeMedals: 0,
                            meritMedals: 0,
                        });
                    }

                    const group = groups.get(sportKey);

                    if (group) {
                        group.events.push(event);
                        group.totalMedals +=
                            (medals.gold ?? 0) +
                            (medals.silver ?? 0) +
                            (medals.bronze ?? 0) +
                            (medals.merit ?? 0);
                        group.goldMedals += medals.gold ?? 0;
                        group.silverMedals += medals.silver ?? 0;
                        group.bronzeMedals += medals.bronze ?? 0;
                        group.meritMedals += medals.merit ?? 0;
                    }

                    return groups;
                },
                new Map<
                    string,
                    {
                        sportKey: string;
                        sportName: string;
                        events: EventRow[];
                        totalMedals: number;
                        goldMedals: number;
                        silverMedals: number;
                        bronzeMedals: number;
                        meritMedals: number;
                    }
                >(),
            )
            .values(),
    );
    let eventSerialNumber = 0;

    const organizationId =
        (page.props.auth as { user?: { organization_id?: number } } | undefined)
            ?.user?.organization_id ?? null;

    return (
        <>
            <Head title={tournament.name} />

            {organizationId !== null && (
                <PointsUpdatesListener
                    organizationId={organizationId}
                    onFinished={(event) => {
                        if (event.tournament_id === tournament.id) {
                            router.reload();
                            toast.success(
                                t('Points updated for :name.').replace(
                                    ':name',
                                    event.name,
                                ),
                            );
                        }
                    }}
                />
            )}

            <div className="space-y-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <Button variant="outline" size="sm" asChild>
                            <Link
                                href={tournamentsIndex.url({
                                    query: tournamentContextQuery(),
                                })}
                            >
                                <ArrowLeft className="mr-1.5 h-4 w-4" />
                                {t('Back')}
                            </Link>
                        </Button>
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                                    {tournament.name}
                                </h1>
                                <Badge variant="outline">
                                    {tournamentStatus()}
                                </Badge>
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-2 sm:justify-end">
                        <Button variant="outline" size="sm" asChild>
                            <Link href={editTournament.url(tournament.id)}>
                                {t('Edit')}
                            </Link>
                        </Button>
                        <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => setDeleteTournamentOpen(true)}
                        >
                            {t('Delete')}
                        </Button>
                    </div>
                </div>

                <Tabs value={activeTab}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <TabsList>
                            <TabsTrigger value="overview" asChild>
                                <Link
                                    href={showTournament.url(tournament.id, {
                                        query: tournamentContextQuery(),
                                    })}
                                    prefetch
                                >
                                    {t('Overview')}
                                </Link>
                            </TabsTrigger>
                            <TabsTrigger value="events" asChild>
                                <Link
                                    href={tournamentEvents.url(tournament.id, {
                                        query: buildEventFilterQuery(),
                                    })}
                                    prefetch
                                >
                                    {t('Events')}
                                </Link>
                            </TabsTrigger>
                        </TabsList>
                        {activeTab === 'events' && (
                            <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
                                {eventOverviewCards.map((item) => (
                                    <div
                                        key={item.label}
                                        className="flex items-center gap-1.5 rounded-lg border bg-card px-2 py-1 text-xs"
                                    >
                                        <item.icon className="h-3.5 w-3.5 text-muted-foreground" />
                                        <span className="text-muted-foreground">
                                            {item.label}
                                        </span>
                                        <span className="font-semibold tabular-nums">
                                            {item.value}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Overview */}
                    <TabsContent value="overview">
                        <div className="space-y-4">
                            <section className="space-y-3">
                                <div>
                                    <Heading
                                        variant="small"
                                        title={t('Overview')}
                                    />
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {t(
                                            'Plain summary with facts, counts, medal split, and sport activity.',
                                        )}
                                    </p>
                                </div>

                                <div className="overflow-hidden rounded-lg border">
                                    <div className="border-b bg-muted/15 px-3 py-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                        {t('Tournament details')}
                                    </div>
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full table-fixed text-sm">
                                            <tbody className="divide-y">
                                                {Array.from({
                                                    length: Math.ceil(
                                                        snapshotItems.length /
                                                            2,
                                                    ),
                                                }).map((_, rowIndex) => {
                                                    const row =
                                                        snapshotItems.slice(
                                                            rowIndex * 2,
                                                            rowIndex * 2 + 2,
                                                        );

                                                    return (
                                                        <tr
                                                            key={`snapshot-${rowIndex}`}
                                                            className="align-top"
                                                        >
                                                            {row.map((item) => (
                                                                <Fragment
                                                                    key={
                                                                        item.label
                                                                    }
                                                                >
                                                                    <th className="w-32 bg-muted/20 px-2.5 py-2 text-left text-[11px] font-medium tracking-wide text-muted-foreground uppercase sm:w-40">
                                                                        {
                                                                            item.label
                                                                        }
                                                                    </th>
                                                                    <td className="px-2.5 py-2 text-sm font-medium">
                                                                        {item.value ?? (
                                                                            <span className="text-muted-foreground">
                                                                                —
                                                                            </span>
                                                                        )}
                                                                    </td>
                                                                </Fragment>
                                                            ))}
                                                            {row.length ===
                                                            1 ? (
                                                                <>
                                                                    <th className="w-32 bg-muted/20 px-2.5 py-2 sm:w-40" />
                                                                    <td className="px-2.5 py-2" />
                                                                </>
                                                            ) : null}
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                <div className="overflow-hidden rounded-lg border">
                                    <div className="border-b bg-muted/15 px-3 py-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                        {t('Core counts')}
                                    </div>
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full table-fixed text-sm">
                                            <thead className="bg-muted/20">
                                                <tr>
                                                    {overviewCards.map(
                                                        (item) => (
                                                            <th
                                                                key={item.label}
                                                                className="px-2.5 py-2 text-left text-[11px] font-medium tracking-wide text-muted-foreground uppercase"
                                                            >
                                                                {item.label}
                                                            </th>
                                                        ),
                                                    )}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                <tr className="border-t">
                                                    {overviewCards.map(
                                                        (item) => (
                                                            <td
                                                                key={item.label}
                                                                className="px-2.5 py-2 text-base font-semibold tabular-nums"
                                                            >
                                                                {item.value}
                                                            </td>
                                                        ),
                                                    )}
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                <div className="overflow-hidden rounded-lg border">
                                    <div className="border-b bg-muted/15 px-3 py-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                        {t('Medal positions')}
                                    </div>
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full table-fixed text-sm">
                                            <thead className="bg-muted/20">
                                                <tr>
                                                    {medalPositionItems.map(
                                                        (item) => (
                                                            <th
                                                                key={item.label}
                                                                className="px-2.5 py-2 text-left text-[11px] font-medium tracking-wide text-muted-foreground uppercase"
                                                            >
                                                                {item.label}
                                                            </th>
                                                        ),
                                                    )}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                <tr className="border-t">
                                                    {medalPositionItems.map(
                                                        (item) => (
                                                            <td
                                                                key={item.label}
                                                                className="px-2.5 py-2 text-base font-semibold tabular-nums"
                                                            >
                                                                {item.value}
                                                            </td>
                                                        ),
                                                    )}
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                <div className="overflow-hidden rounded-lg border">
                                    <div className="border-b bg-muted/15 px-3 py-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                        {t('Players by sport')}
                                    </div>
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full text-sm">
                                            <thead className="bg-muted/20">
                                                <tr>
                                                    <SerialHead />
                                                    <th className="px-2.5 py-2 text-left text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                                                        {t('Sport')}
                                                    </th>
                                                    <th className="px-2.5 py-2 text-left text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                                                        {t('Participants')}
                                                    </th>
                                                    <th className="px-2.5 py-2 text-left text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                                                        {t('Events')}
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y">
                                                {compactSports.length === 0 ? (
                                                    <tr>
                                                        <td
                                                            colSpan={4}
                                                            className="px-2.5 py-3 text-sm text-muted-foreground"
                                                        >
                                                            {t(
                                                                'No events yet.',
                                                            )}
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    compactSports.map(
                                                        (sport, index) => (
                                                            <tr key={sport.id}>
                                                                <SerialCell
                                                                    number={
                                                                        index +
                                                                        1
                                                                    }
                                                                />
                                                                <td className="px-2.5 py-2 font-medium">
                                                                    {sport.name}
                                                                </td>
                                                                <td className="px-2.5 py-2 tabular-nums">
                                                                    {
                                                                        sport.participants_count
                                                                    }
                                                                </td>
                                                                <td className="px-2.5 py-2 tabular-nums">
                                                                    {
                                                                        sport.events_count
                                                                    }
                                                                </td>
                                                            </tr>
                                                        ),
                                                    )
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </section>
                        </div>
                    </TabsContent>

                    {/* Events */}
                    <TabsContent value="events" className="space-y-4">
                        {activeTab === 'events' ? (
                            <>
                                <section className="overflow-hidden rounded-xl border bg-card">
                                    <div className="border-b bg-muted/30 px-4 py-3">
                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                            <div>
                                                <h2 className="text-base font-semibold">
                                                    {t('Tournament events')}
                                                </h2>
                                                <p className="text-sm text-muted-foreground">
                                                    {t(
                                                        'Manage event structure, classifications, and participation coverage.',
                                                    )}
                                                </p>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <div className="flex items-center gap-2">
                                                    <Label
                                                        htmlFor="event-report-orientation"
                                                        className="text-xs text-muted-foreground"
                                                    >
                                                        {t('Orientation')}
                                                    </Label>
                                                    <Select
                                                        value={
                                                            eventReportOrientation
                                                        }
                                                        onValueChange={(
                                                            value,
                                                        ) =>
                                                            setEventReportOrientation(
                                                                value as PrintOrientation,
                                                            )
                                                        }
                                                    >
                                                        <SelectTrigger
                                                            id="event-report-orientation"
                                                            className="h-9 w-36"
                                                        >
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="landscape">
                                                                {t('Landscape')}
                                                            </SelectItem>
                                                            <SelectItem value="portrait">
                                                                {t('Portrait')}
                                                            </SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() =>
                                                        handleEventsReportPrint(
                                                            'detail',
                                                        )
                                                    }
                                                >
                                                    <Printer className="mr-1.5 h-4 w-4" />
                                                    {t('Print detail report')}
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() =>
                                                        handleEventsReportPrint(
                                                            'summary',
                                                        )
                                                    }
                                                >
                                                    <Printer className="mr-1.5 h-4 w-4" />
                                                    {t('Print summary report')}
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() =>
                                                        handleEventsReportPrint(
                                                            'medal_log',
                                                        )
                                                    }
                                                >
                                                    <Printer className="mr-1.5 h-4 w-4" />
                                                    {t('Print medal log')}
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() =>
                                                        handleEventsReportPrint(
                                                            'sport_medal_log',
                                                        )
                                                    }
                                                >
                                                    <Printer className="mr-1.5 h-4 w-4" />
                                                    {t('Print sport medal log')}
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() =>
                                                        handleEventsReportExport(
                                                            'detail',
                                                        )
                                                    }
                                                >
                                                    <FileDown className="mr-1.5 h-4 w-4" />
                                                    {t('Export detail (Excel)')}
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() =>
                                                        handleEventsReportExport(
                                                            'summary',
                                                        )
                                                    }
                                                >
                                                    <FileDown className="mr-1.5 h-4 w-4" />
                                                    {t(
                                                        'Export summary (Excel)',
                                                    )}
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    onClick={() =>
                                                        setAddEventOpen(true)
                                                    }
                                                >
                                                    <Plus className="mr-1.5 h-4 w-4" />
                                                    {t('Add event')}
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2 border-b p-2">
                                        <TextFilterPill
                                            label={t('Search')}
                                            value={eventFilters.q ?? ''}
                                            placeholder={t('Search events…')}
                                            onApply={(value) =>
                                                applyEventFilters({
                                                    q: value || null,
                                                })
                                            }
                                        />
                                        <FilterPill
                                            label={t('Sport')}
                                            activeLabel={
                                                sports.find(
                                                    (sport) =>
                                                        String(sport.id) ===
                                                        eventFilters.sport_id,
                                                )?.name
                                            }
                                            onClear={() =>
                                                applyEventFilters({
                                                    sport_id: null,
                                                })
                                            }
                                        >
                                            <SearchableOptionList
                                                options={sports.map(
                                                    (sport) => ({
                                                        value: String(sport.id),
                                                        label: sport.name,
                                                    }),
                                                )}
                                                value={
                                                    eventFilters.sport_id ??
                                                    undefined
                                                }
                                                searchPlaceholder={t(
                                                    'Search sports…',
                                                )}
                                                onSelect={(value) =>
                                                    applyEventFilters({
                                                        sport_id: value ?? null,
                                                    })
                                                }
                                            />
                                        </FilterPill>
                                        <FilterPill
                                            label={t('Gender')}
                                            activeLabel={
                                                eventFilters.gender
                                                    ? genderClassLabel(
                                                          eventFilters.gender,
                                                          t,
                                                      )
                                                    : undefined
                                            }
                                            onClear={() =>
                                                applyEventFilters({
                                                    gender: null,
                                                })
                                            }
                                        >
                                            <OptionList
                                                options={GENDER_CLASSES.map(
                                                    (genderClass) => ({
                                                        value: genderClass,
                                                        label: genderClassLabel(
                                                            genderClass,
                                                            t,
                                                        ),
                                                    }),
                                                )}
                                                value={
                                                    eventFilters.gender ??
                                                    undefined
                                                }
                                                onSelect={(value) =>
                                                    applyEventFilters({
                                                        gender: value ?? null,
                                                    })
                                                }
                                            />
                                        </FilterPill>
                                        <FilterPill
                                            label={t('Participation')}
                                            activeLabel={
                                                eventFilters.participation_status ===
                                                'with'
                                                    ? t('With participants')
                                                    : eventFilters.participation_status ===
                                                        'without'
                                                      ? t(
                                                            'Without participants',
                                                        )
                                                      : undefined
                                            }
                                            onClear={() =>
                                                applyEventFilters({
                                                    participation_status: null,
                                                })
                                            }
                                        >
                                            <OptionList
                                                options={[
                                                    {
                                                        value: 'with',
                                                        label: t(
                                                            'With participants',
                                                        ),
                                                    },
                                                    {
                                                        value: 'without',
                                                        label: t(
                                                            'Without participants',
                                                        ),
                                                    },
                                                ]}
                                                value={
                                                    eventFilters.participation_status ??
                                                    undefined
                                                }
                                                onSelect={(value) =>
                                                    applyEventFilters({
                                                        participation_status:
                                                            value ?? null,
                                                    })
                                                }
                                            />
                                        </FilterPill>
                                        <FilterPill
                                            label={t('Type')}
                                            activeLabel={
                                                eventFilters.event_type
                                                    ? t(
                                                          eventFilters.event_type ===
                                                              'team'
                                                              ? 'Team'
                                                              : 'Individual',
                                                      )
                                                    : undefined
                                            }
                                            onClear={() =>
                                                applyEventFilters({
                                                    event_type: null,
                                                })
                                            }
                                        >
                                            <OptionList
                                                options={[
                                                    {
                                                        value: 'individual',
                                                        label: t('Individual'),
                                                    },
                                                    {
                                                        value: 'team',
                                                        label: t('Team'),
                                                    },
                                                ]}
                                                value={
                                                    eventFilters.event_type ??
                                                    undefined
                                                }
                                                onSelect={(value) =>
                                                    applyEventFilters({
                                                        event_type:
                                                            (value as
                                                                | 'individual'
                                                                | 'team'
                                                                | undefined) ??
                                                            null,
                                                    })
                                                }
                                            />
                                        </FilterPill>
                                        <div className="min-w-0 flex-1" />
                                        {hasEventFilters ? (
                                            <button
                                                type="button"
                                                className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground"
                                                onClick={clearEventFilters}
                                            >
                                                <X className="mr-1 inline size-3" />
                                                {t('Clear filters')}
                                            </button>
                                        ) : null}
                                    </div>
                                    <div className="px-4 py-3 text-xs text-muted-foreground">
                                        {(events ?? []).length}{' '}
                                        {t('events shown')}
                                        {hasEventFilters
                                            ? ` · ${t('filtered')}`
                                            : ''}
                                    </div>
                                    <div className="overflow-x-auto">
                                        <Table className="min-w-[1140px] text-[11px] leading-tight">
                                            <TableHeader className="bg-muted/30 text-[11px]">
                                                <TableRow className="hover:bg-muted/30">
                                                    <TableHead
                                                        rowSpan={2}
                                                        className="w-14 text-center align-middle whitespace-nowrap"
                                                    >
                                                        {t('S.No.')}
                                                    </TableHead>
                                                    <TableHead
                                                        rowSpan={2}
                                                        className="text-center align-middle"
                                                    >
                                                        {t('Event')}
                                                    </TableHead>
                                                    <TableHead
                                                        colSpan={4}
                                                        className="text-center align-middle"
                                                    >
                                                        {t('Player')}
                                                    </TableHead>
                                                    <TableHead
                                                        rowSpan={2}
                                                        className="w-20 text-center align-middle"
                                                    >
                                                        {t('Gender')}
                                                    </TableHead>
                                                    <TableHead
                                                        rowSpan={2}
                                                        className="w-20 text-center align-middle"
                                                    >
                                                        {t('Type')}
                                                    </TableHead>
                                                    <TableHead
                                                        rowSpan={2}
                                                        className="w-20 text-center align-middle"
                                                    >
                                                        {t('Participants')}
                                                    </TableHead>
                                                    <TableHead
                                                        colSpan={5}
                                                        className="text-center align-middle"
                                                    >
                                                        {t('Medals')}
                                                    </TableHead>
                                                    <TableHead
                                                        rowSpan={2}
                                                        className="sticky right-0 z-20 w-0 bg-card text-center align-middle"
                                                    >
                                                        {t('Actions')}
                                                    </TableHead>
                                                </TableRow>
                                                <TableRow className="hover:bg-muted/30">
                                                    <TableHead className="w-20 text-center align-middle whitespace-nowrap">
                                                        {t('PNO')}
                                                    </TableHead>
                                                    <TableHead className="w-32 text-center align-middle">
                                                        {t('Rank')}
                                                    </TableHead>
                                                    <TableHead className="min-w-40 text-center align-middle">
                                                        {t('Player Name')}
                                                    </TableHead>
                                                    <TableHead className="w-36 text-center align-middle">
                                                        {t('Playable Event')}
                                                    </TableHead>
                                                    <TableHead className="w-12 text-center align-middle">
                                                        {t('Gold')}
                                                    </TableHead>
                                                    <TableHead className="w-12 text-center align-middle">
                                                        {t('Silver')}
                                                    </TableHead>
                                                    <TableHead className="w-12 text-center align-middle">
                                                        {t('Bronze')}
                                                    </TableHead>
                                                    <TableHead className="w-12 text-center align-middle">
                                                        {t('Merit')}
                                                    </TableHead>
                                                    <TableHead className="w-14 text-center align-middle">
                                                        {t('Total')}
                                                    </TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {(events ?? []).length === 0 ? (
                                                    <TableRow>
                                                        <TableCell
                                                            colSpan={
                                                                eventTableColSpan
                                                            }
                                                            className="py-12 text-center text-muted-foreground"
                                                        >
                                                            {hasEventFilters
                                                                ? t(
                                                                      'No events match your filters.',
                                                                  )
                                                                : t(
                                                                      'No events yet.',
                                                                  )}
                                                        </TableCell>
                                                    </TableRow>
                                                ) : (
                                                    <>
                                                        {eventGroups.map(
                                                            (group) => (
                                                                <Fragment
                                                                    key={
                                                                        group.sportKey
                                                                    }
                                                                >
                                                                    <TableRow className="bg-muted/50 hover:bg-muted/50">
                                                                        <TableCell
                                                                            colSpan={
                                                                                eventTableColSpan
                                                                            }
                                                                            className="py-2.5 font-medium"
                                                                        >
                                                                            <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                                                                                <span className="text-sm font-semibold">
                                                                                    {
                                                                                        group.sportName
                                                                                    }
                                                                                    <span className="ml-2 text-sm font-semibold text-muted-foreground">
                                                                                        (
                                                                                        {
                                                                                            group
                                                                                                .events
                                                                                                .length
                                                                                        }{' '}
                                                                                        {t(
                                                                                            'events',
                                                                                        )}

                                                                                        )
                                                                                    </span>
                                                                                </span>
                                                                                <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                                                                                    <span className="inline-flex items-center gap-1">
                                                                                        <Medal className="h-3.5 w-3.5 text-amber-500" />
                                                                                        {
                                                                                            group.totalMedals
                                                                                        }{' '}
                                                                                        {t(
                                                                                            'medals',
                                                                                        )}
                                                                                    </span>
                                                                                    <span>
                                                                                        {t(
                                                                                            'Gold',
                                                                                        )}

                                                                                        :{' '}
                                                                                        {
                                                                                            group.goldMedals
                                                                                        }
                                                                                    </span>
                                                                                    <span>
                                                                                        {t(
                                                                                            'Silver',
                                                                                        )}

                                                                                        :{' '}
                                                                                        {
                                                                                            group.silverMedals
                                                                                        }
                                                                                    </span>
                                                                                    <span>
                                                                                        {t(
                                                                                            'Bronze',
                                                                                        )}

                                                                                        :{' '}
                                                                                        {
                                                                                            group.bronzeMedals
                                                                                        }
                                                                                    </span>
                                                                                    <span>
                                                                                        {t(
                                                                                            'Merit',
                                                                                        )}

                                                                                        :{' '}
                                                                                        {
                                                                                            group.meritMedals
                                                                                        }
                                                                                    </span>
                                                                                </span>
                                                                            </div>
                                                                        </TableCell>
                                                                    </TableRow>
                                                                    {group.events.map(
                                                                        (
                                                                            ev,
                                                                        ) => {
                                                                            eventSerialNumber += 1;
                                                                            const label =
                                                                                eventSubtitle(
                                                                                    ev,
                                                                                    t,
                                                                                );
                                                                            const participantPreviews =
                                                                                ev.participant_previews ?? {
                                                                                    players:
                                                                                        [],
                                                                                    more_players:
                                                                                        [],
                                                                                    total_players: 0,
                                                                                };
                                                                            const allPlayers =
                                                                                [
                                                                                    ...participantPreviews.players,
                                                                                    ...participantPreviews.more_players,
                                                                                ];
                                                                            const isTeamEvent =
                                                                                ev.event_type ===
                                                                                'team';
                                                                            const eventMedals =
                                                                                ev.medals_by_type ??
                                                                                ZERO_MEDAL_COUNTS;
                                                                            const playerRows =
                                                                                allPlayers.length >
                                                                                0
                                                                                    ? allPlayers
                                                                                    : [
                                                                                          {
                                                                                              id: -ev.id,
                                                                                              full_name:
                                                                                                  t(
                                                                                                      'No participants',
                                                                                                  ),
                                                                                              pno: null,
                                                                                              medals_by_type:
                                                                                                  ZERO_MEDAL_COUNTS,
                                                                                          },
                                                                                      ];
                                                                            const participantCount =
                                                                                participantPreviews.total_players >
                                                                                0
                                                                                    ? participantPreviews.total_players
                                                                                    : ev.participations_count;

                                                                            return (
                                                                                <Fragment
                                                                                    key={`event-${ev.id}`}
                                                                                >
                                                                                    {playerRows.map(
                                                                                        (
                                                                                            player,
                                                                                            playerIndex,
                                                                                        ) => {
                                                                                            const isFirstPlayerRow =
                                                                                                playerIndex ===
                                                                                                0;
                                                                                            const rowMedals =
                                                                                                isTeamEvent
                                                                                                    ? eventMedals
                                                                                                    : (player.medals_by_type ??
                                                                                                      ZERO_MEDAL_COUNTS);
                                                                                            const rowTotalMedals =
                                                                                                isTeamEvent
                                                                                                    ? ev.medals_count
                                                                                                    : medalCountTotal(
                                                                                                          rowMedals,
                                                                                                      );
                                                                                            const playableEvent =
                                                                                                player
                                                                                                    .sport_profile
                                                                                                    ?.sport_event;
                                                                                            const playerRankLabel =
                                                                                                resolveRankLabel(
                                                                                                    player.rank,
                                                                                                    ranks,
                                                                                                    locale,
                                                                                                );

                                                                                            return (
                                                                                                <TableRow
                                                                                                    key={`event-${ev.id}-player-${player.id}-${playerIndex}`}
                                                                                                    className="align-middle"
                                                                                                >
                                                                                                    {isFirstPlayerRow ? (
                                                                                                        <TableCell
                                                                                                            rowSpan={
                                                                                                                playerRows.length
                                                                                                            }
                                                                                                            className="w-14 px-2 py-1.5 text-center align-middle text-[11px] text-muted-foreground tabular-nums"
                                                                                                        >
                                                                                                            {
                                                                                                                eventSerialNumber
                                                                                                            }
                                                                                                        </TableCell>
                                                                                                    ) : null}
                                                                                                    {isFirstPlayerRow ? (
                                                                                                        <TableCell
                                                                                                            rowSpan={
                                                                                                                playerRows.length
                                                                                                            }
                                                                                                            className="px-2 py-1.5 text-center align-middle"
                                                                                                        >
                                                                                                            <div className="space-y-1 text-center">
                                                                                                                <Link
                                                                                                                    href={showEvent.url(
                                                                                                                        {
                                                                                                                            tournament:
                                                                                                                                tournament.id,
                                                                                                                            event: ev.id,
                                                                                                                        },
                                                                                                                        {
                                                                                                                            query: buildEventFilterQuery(),
                                                                                                                        },
                                                                                                                    )}
                                                                                                                    className="inline-block leading-snug font-medium hover:underline"
                                                                                                                >
                                                                                                                    {
                                                                                                                        label.title
                                                                                                                    }
                                                                                                                </Link>
                                                                                                                {label.fallbackName ? (
                                                                                                                    <p className="text-xs text-muted-foreground">
                                                                                                                        {
                                                                                                                            label.fallbackName
                                                                                                                        }
                                                                                                                    </p>
                                                                                                                ) : null}
                                                                                                            </div>
                                                                                                        </TableCell>
                                                                                                    ) : null}
                                                                                                    <TableCell className="w-20 px-2 py-1.5 text-center align-middle text-[11px] whitespace-nowrap text-muted-foreground tabular-nums">
                                                                                                        {player.pno ??
                                                                                                            '—'}
                                                                                                    </TableCell>
                                                                                                    <TableCell className="w-32 px-2 py-1.5 text-center align-middle">
                                                                                                        <span
                                                                                                            className={
                                                                                                                playerRankLabel
                                                                                                                    ? 'font-medium text-foreground'
                                                                                                                    : 'text-muted-foreground'
                                                                                                            }
                                                                                                        >
                                                                                                            {playerRankLabel ||
                                                                                                                '—'}
                                                                                                        </span>
                                                                                                    </TableCell>
                                                                                                    <TableCell className="min-w-40 px-2 py-1.5 text-center align-middle">
                                                                                                        <span
                                                                                                            className={
                                                                                                                allPlayers.length >
                                                                                                                0
                                                                                                                    ? 'font-medium text-foreground'
                                                                                                                    : 'text-muted-foreground'
                                                                                                            }
                                                                                                        >
                                                                                                            {
                                                                                                                player.full_name
                                                                                                            }
                                                                                                        </span>
                                                                                                    </TableCell>
                                                                                                    <TableCell className="w-36 px-2 py-1.5 text-center align-middle text-muted-foreground">
                                                                                                        {playableEvent ??
                                                                                                            '—'}
                                                                                                    </TableCell>
                                                                                                    {isFirstPlayerRow ? (
                                                                                                        <TableCell
                                                                                                            rowSpan={
                                                                                                                playerRows.length
                                                                                                            }
                                                                                                            className="w-20 px-2 py-1.5 text-center align-middle"
                                                                                                        >
                                                                                                            <span
                                                                                                                className={eventBadgeClass(
                                                                                                                    'class',
                                                                                                                )}
                                                                                                            >
                                                                                                                {genderClassLabel(
                                                                                                                    ev.gender_class,
                                                                                                                    t,
                                                                                                                )}
                                                                                                            </span>
                                                                                                        </TableCell>
                                                                                                    ) : null}
                                                                                                    {isFirstPlayerRow ? (
                                                                                                        <TableCell
                                                                                                            rowSpan={
                                                                                                                playerRows.length
                                                                                                            }
                                                                                                            className="w-20 px-2 py-1.5 text-center align-middle"
                                                                                                        >
                                                                                                            <span
                                                                                                                className={eventBadgeClass(
                                                                                                                    'detail',
                                                                                                                )}
                                                                                                            >
                                                                                                                {ev.event_type ===
                                                                                                                'team'
                                                                                                                    ? t(
                                                                                                                          'Team',
                                                                                                                      )
                                                                                                                    : t(
                                                                                                                          'Individual',
                                                                                                                      )}
                                                                                                            </span>
                                                                                                        </TableCell>
                                                                                                    ) : null}
                                                                                                    {isFirstPlayerRow ? (
                                                                                                        <TableCell
                                                                                                            rowSpan={
                                                                                                                playerRows.length
                                                                                                            }
                                                                                                            className="w-20 px-2 py-1.5 text-center align-middle"
                                                                                                        >
                                                                                                            <span
                                                                                                                className={eventBadgeClass(
                                                                                                                    'count',
                                                                                                                )}
                                                                                                            >
                                                                                                                <Users className="h-3.5 w-3.5" />
                                                                                                                {
                                                                                                                    participantCount
                                                                                                                }
                                                                                                            </span>
                                                                                                        </TableCell>
                                                                                                    ) : null}
                                                                                                    {isTeamEvent ? (
                                                                                                        isFirstPlayerRow ? (
                                                                                                            <>
                                                                                                                <TableCell
                                                                                                                    rowSpan={
                                                                                                                        playerRows.length
                                                                                                                    }
                                                                                                                    className="w-12 px-2 py-1.5 text-center align-middle tabular-nums"
                                                                                                                >
                                                                                                                    <span className="text-amber-600">
                                                                                                                        {
                                                                                                                            rowMedals.gold
                                                                                                                        }
                                                                                                                    </span>
                                                                                                                </TableCell>
                                                                                                                <TableCell
                                                                                                                    rowSpan={
                                                                                                                        playerRows.length
                                                                                                                    }
                                                                                                                    className="w-12 px-2 py-1.5 text-center align-middle tabular-nums"
                                                                                                                >
                                                                                                                    {
                                                                                                                        rowMedals.silver
                                                                                                                    }
                                                                                                                </TableCell>
                                                                                                                <TableCell
                                                                                                                    rowSpan={
                                                                                                                        playerRows.length
                                                                                                                    }
                                                                                                                    className="w-12 px-2 py-1.5 text-center align-middle tabular-nums"
                                                                                                                >
                                                                                                                    {
                                                                                                                        rowMedals.bronze
                                                                                                                    }
                                                                                                                </TableCell>
                                                                                                                <TableCell
                                                                                                                    rowSpan={
                                                                                                                        playerRows.length
                                                                                                                    }
                                                                                                                    className="w-12 px-2 py-1.5 text-center align-middle tabular-nums"
                                                                                                                >
                                                                                                                    <span className="text-emerald-700 dark:text-emerald-300">
                                                                                                                        {
                                                                                                                            rowMedals.merit
                                                                                                                        }
                                                                                                                    </span>
                                                                                                                </TableCell>
                                                                                                                <TableCell
                                                                                                                    rowSpan={
                                                                                                                        playerRows.length
                                                                                                                    }
                                                                                                                    className="w-14 px-2 py-1.5 text-center align-middle tabular-nums"
                                                                                                                >
                                                                                                                    <span className="font-semibold">
                                                                                                                        {
                                                                                                                            rowTotalMedals
                                                                                                                        }
                                                                                                                    </span>
                                                                                                                </TableCell>
                                                                                                            </>
                                                                                                        ) : null
                                                                                                    ) : (
                                                                                                        <>
                                                                                                            <TableCell className="w-12 px-2 py-1.5 text-center align-middle tabular-nums">
                                                                                                                <span className="text-amber-600">
                                                                                                                    {
                                                                                                                        rowMedals.gold
                                                                                                                    }
                                                                                                                </span>
                                                                                                            </TableCell>
                                                                                                            <TableCell className="w-12 px-2 py-1.5 text-center align-middle tabular-nums">
                                                                                                                {
                                                                                                                    rowMedals.silver
                                                                                                                }
                                                                                                            </TableCell>
                                                                                                            <TableCell className="w-12 px-2 py-1.5 text-center align-middle tabular-nums">
                                                                                                                {
                                                                                                                    rowMedals.bronze
                                                                                                                }
                                                                                                            </TableCell>
                                                                                                            <TableCell className="w-12 px-2 py-1.5 text-center align-middle tabular-nums">
                                                                                                                <span className="text-emerald-700 dark:text-emerald-300">
                                                                                                                    {
                                                                                                                        rowMedals.merit
                                                                                                                    }
                                                                                                                </span>
                                                                                                            </TableCell>
                                                                                                            <TableCell className="w-14 px-2 py-1.5 text-center align-middle tabular-nums">
                                                                                                                <span className="font-semibold">
                                                                                                                    {
                                                                                                                        rowTotalMedals
                                                                                                                    }
                                                                                                                </span>
                                                                                                            </TableCell>
                                                                                                        </>
                                                                                                    )}
                                                                                                    {isFirstPlayerRow ? (
                                                                                                        <TableCell
                                                                                                            rowSpan={
                                                                                                                playerRows.length
                                                                                                            }
                                                                                                            className="sticky right-0 z-10 w-0 bg-card px-1.5 py-1 text-center align-middle"
                                                                                                        >
                                                                                                            <div className="flex items-center justify-center gap-1">
                                                                                                                <Button
                                                                                                                    variant="ghost"
                                                                                                                    size="icon"
                                                                                                                    title={t(
                                                                                                                        'View',
                                                                                                                    )}
                                                                                                                    asChild
                                                                                                                >
                                                                                                                    <Link
                                                                                                                        href={showEvent.url(
                                                                                                                            {
                                                                                                                                tournament:
                                                                                                                                    tournament.id,
                                                                                                                                event: ev.id,
                                                                                                                            },
                                                                                                                            {
                                                                                                                                query: buildEventFilterQuery(),
                                                                                                                            },
                                                                                                                        )}
                                                                                                                    >
                                                                                                                        <Eye className="h-4 w-4 text-sky-600" />
                                                                                                                        <span className="sr-only">
                                                                                                                            {t(
                                                                                                                                'View',
                                                                                                                            )}
                                                                                                                        </span>
                                                                                                                    </Link>
                                                                                                                </Button>
                                                                                                                <Button
                                                                                                                    variant="ghost"
                                                                                                                    size="icon"
                                                                                                                    title={t(
                                                                                                                        ev.can_update_structure
                                                                                                                            ? 'Edit event'
                                                                                                                            : 'Event cannot be edited after participants are added',
                                                                                                                    )}
                                                                                                                    disabled={
                                                                                                                        !ev.can_update_structure
                                                                                                                    }
                                                                                                                    onClick={() =>
                                                                                                                        setEditingEvent(
                                                                                                                            ev,
                                                                                                                        )
                                                                                                                    }
                                                                                                                >
                                                                                                                    <Pencil className="h-4 w-4 text-amber-600" />
                                                                                                                    <span className="sr-only">
                                                                                                                        {t(
                                                                                                                            'Edit event',
                                                                                                                        )}
                                                                                                                    </span>
                                                                                                                </Button>
                                                                                                                <Button
                                                                                                                    variant="ghost"
                                                                                                                    size="icon"
                                                                                                                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                                                                                    title={t(
                                                                                                                        'Delete event',
                                                                                                                    )}
                                                                                                                    onClick={() =>
                                                                                                                        setDeletingEvent(
                                                                                                                            ev,
                                                                                                                        )
                                                                                                                    }
                                                                                                                >
                                                                                                                    <Trash2 className="h-4 w-4" />
                                                                                                                    <span className="sr-only">
                                                                                                                        {t(
                                                                                                                            'Delete event',
                                                                                                                        )}
                                                                                                                    </span>
                                                                                                                </Button>
                                                                                                            </div>
                                                                                                        </TableCell>
                                                                                                    ) : null}
                                                                                                </TableRow>
                                                                                            );
                                                                                        },
                                                                                    )}
                                                                                </Fragment>
                                                                            );
                                                                        },
                                                                    )}
                                                                </Fragment>
                                                            ),
                                                        )}
                                                    </>
                                                )}
                                            </TableBody>
                                        </Table>
                                    </div>
                                </section>
                            </>
                        ) : null}
                    </TabsContent>
                </Tabs>
            </div>

            {/* Dialogs */}
            <AddEventDialog
                open={addEventOpen}
                onOpenChange={setAddEventOpen}
                tournament={tournament}
                options={{ sports, eventVariants }}
                addedVariantIds={addedVariantIds}
            />
            {editingEvent && (
                <EditEventDialog
                    key={editingEvent.id}
                    open
                    onOpenChange={() => setEditingEvent(null)}
                    tournamentId={tournament.id}
                    event={editingEvent}
                    options={{ sports, eventVariants }}
                />
            )}
            <ConfirmationDialog
                variant="destructive"
                open={deletingEvent !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setDeletingEvent(null);
                    }
                }}
                title={t('Delete event')}
                description={t(
                    'This will permanently delete the event and all its participations. This action cannot be undone.',
                )}
                confirmLabel={t('Delete event')}
                onConfirm={handleDeleteEvent}
                processing={deletingEventProcessing}
            />
            <ConfirmationDialog
                variant="destructive"
                open={deleteTournamentOpen}
                onOpenChange={setDeleteTournamentOpen}
                title={t('Delete tournament')}
                description={t(
                    'This will permanently delete the tournament and all its events and participations. This action cannot be undone.',
                )}
                confirmLabel={t('Delete tournament')}
                onConfirm={handleDeleteTournament}
                processing={deletingTournamentProcessing}
            />
        </>
    );
}
