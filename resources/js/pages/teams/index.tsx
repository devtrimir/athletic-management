import { Head, Link, router } from '@inertiajs/react';
import {
    CalendarDays,
    Download,
    Eye,
    IdCard,
    Mail,
    Phone,
    Plus,
    Printer,
    ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { toast } from 'sonner';
import TeamController from '@/actions/App/Http/Controllers/TeamController';
import { index as exportTeamsUrl } from '@/actions/App/Http/Controllers/TeamExportController';
import { Combobox } from '@/components/combobox';
import {
    OptionFilterPill,
    TextFilterPill,
    namedOptions,
} from '@/components/data-table/filter-pill';
import { ListingLayout } from '@/components/data-table/listing-layout';
import { ListingTabs } from '@/components/data-table/listing-tabs';
import { ListingPagination } from '@/components/listing-pagination';
import type {
    PaginatedTeams,
    Team,
} from '@/components/teams/team-listing-types';
import { TeamQuickView } from '@/components/teams/team-quick-view';
import { TeamsTable } from '@/components/teams/teams-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
    appendFilters,
    listingUrl,
    useDebouncedSearch,
    useListingFilters,
} from '@/hooks/use-listing-filters';
import { useTranslation } from '@/hooks/use-translation';
import { playerCategoryLabel } from '@/lib/player-category';
import { players as teamPlayersRoute } from '@/routes/teams';

type Filters = {
    q?: string;
    pno?: string;
    is_active?: string;
    session_id?: string;
    sport_id?: string;
    district_id?: string;
    unit_id?: string;
    location_type?: string;
};

type RefItem = { id: number; name: string };
type UnitItem = { id: number; name: string };
type PrintSheets = {
    all: boolean;
    gd: boolean;
    sportQuota: boolean;
    coaches: boolean;
    removed: boolean;
};
type PrintPageMode = 'portrait' | 'landscape';

export default function TeamsIndex({
    teams,
    filters,
    selectedSessionId,
    sessions,
    sports,
    districts,
    units,
    perPage,
}: {
    teams: PaginatedTeams;
    filters: Filters;
    selectedSessionId: number | null;
    sessions: RefItem[];
    sports: RefItem[];
    districts: RefItem[];
    units: UnitItem[];
    perPage: number;
}) {
    const { t } = useTranslation();

    const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
    const [exportOpen, setExportOpen] = useState(false);
    const [quickViewId, setQuickViewId] = useState<number | null>(null);
    const [quickViewSessionId, setQuickViewSessionId] = useState<string | null>(
        null,
    );
    const [quickViewSessionName, setQuickViewSessionName] = useState<
        string | null
    >(null);
    const [quickViewHistoricalSession, setQuickViewHistoricalSession] =
        useState(false);
    const [inchargeTeam, setInchargeTeam] = useState<Team | null>(null);
    const [teamPrintTeam, setTeamPrintTeam] = useState<Team | null>(null);
    const [printAllTeams, setPrintAllTeams] = useState(false);
    const [printDialogOpen, setPrintDialogOpen] = useState(false);
    const [printSheets, setPrintSheets] = useState<PrintSheets>({
        all: true,
        gd: false,
        sportQuota: false,
        coaches: true,
        removed: true,
    });
    const [exportSheets, setExportSheets] = useState<PrintSheets>({
        all: true,
        gd: false,
        sportQuota: false,
        coaches: true,
        removed: true,
    });
    const [printPageMode, setPrintPageMode] =
        useState<PrintPageMode>('landscape');
    const indexUrl = TeamController.index.url();
    const pageSize = { per_page: String(perPage) };
    const { apply, clear } = useListingFilters(indexUrl, pageSize);
    const applyFilters = (patch: Partial<Filters>) => apply(filters, patch);
    const [search, setSearch] = useDebouncedSearch(filters.q, (q) =>
        applyFilters({ q }),
    );

    /** Another session is a different roster, so page state starts over. */
    function changeSession(sessionId: string) {
        router.get(
            listingUrl(
                indexUrl,
                { ...filters, session_id: sessionId },
                pageSize,
            ),
            {},
            { replace: true },
        );
    }

    function clearFilters() {
        setSelectedIds(new Set());
        clear();
    }

    function toggleRow(id: number) {
        setSelectedIds((prev) => {
            const next = new Set(prev);

            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }

            return next;
        });
    }

    function togglePage() {
        const pageIds = teams.data.map((t) => t.id);
        const allSelected = pageIds.every((id) => selectedIds.has(id));
        setSelectedIds((prev) => {
            const next = new Set(prev);

            for (const id of pageIds) {
                if (allSelected) {
                    next.delete(id);
                } else {
                    next.add(id);
                }
            }

            return next;
        });
    }

    function openQuickView(teamId: number) {
        const sessionId =
            filters.session_id ??
            (selectedSessionId ? String(selectedSessionId) : null);
        const sessionName =
            sessions.find((session) => String(session.id) === sessionId)
                ?.name ?? null;

        setQuickViewId(teamId);
        setQuickViewSessionId(sessionId);
        setQuickViewSessionName(sessionName);
        setQuickViewHistoricalSession(
            selectedSessionId !== null &&
                sessionId !== null &&
                Number(sessionId) !== selectedSessionId,
        );
    }

    const selectedSession =
        sessions.find((session) => String(session.id) === filters.session_id) ??
        null;
    const currentSession = selectedSessionId
        ? sessions.find((session) => session.id === selectedSessionId)
        : null;
    const viewingArchivedSession =
        selectedSessionId !== null &&
        selectedSession !== null &&
        selectedSession.id !== selectedSessionId;

    function buildExportUrl(
        report: 'roster' | 'sankhyatmak' = 'roster',
    ): string {
        const params = new URLSearchParams();

        if (selectedIds.size > 0) {
            selectedIds.forEach((id) => params.append('ids[]', String(id)));
        } else {
            appendFilters(params, filters);
        }

        params.append(
            'export_sections',
            selectedPrintSections(
                exportSheets,
                teams.data.some((team) => team.removed_players_count > 0),
            ),
        );

        if (report === 'sankhyatmak') {
            params.append('report', report);
        }

        return exportTeamsUrl.url() + '?' + params.toString();
    }

    function teamShowUrl(team: Team): string {
        const url = TeamController.show.url(team);

        if (!filters.session_id) {
            return url;
        }

        return `${url}?filter[session_id]=${filters.session_id}`;
    }

    function teamPrintUrl(
        team: Team,
        printOptions: PrintSheets = printSheets,
    ): string {
        const selected: string[] = [];

        if (printOptions.all) {
            selected.push('all');
        }

        if (printOptions.gd) {
            selected.push('gd');
        }

        if (printOptions.sportQuota) {
            selected.push('sport_quota');
        }

        if (printOptions.coaches) {
            selected.push('coaches');
        }

        if (printOptions.removed && team.removed_players_count > 0) {
            selected.push('removed');
        }

        const printSections =
            selected.length === 0 ? 'all' : selected.join(',');

        const query = {
            filter: filters.session_id
                ? {
                      session_id: filters.session_id,
                  }
                : undefined,
            print: '1',
            print_sections: printSections,
            page_mode: printPageMode,
        } as {
            filter?: { session_id: string };
            print: string;
            print_sections?: string;
            page_mode?: PrintPageMode;
        };

        return teamPlayersRoute.url(team, {
            query,
        });
    }

    function teamExportUrl(team: Team): string {
        const params = new URLSearchParams();

        params.append('ids[]', String(team.id));

        if (filters.session_id) {
            params.append('filter[session_id]', filters.session_id);
        }

        if (filters.is_active) {
            params.append('filter[is_active]', filters.is_active);
        }

        params.append(
            'export_sections',
            selectedPrintSections(
                {
                    all: true,
                    gd: false,
                    sportQuota: false,
                    coaches: true,
                    removed: team.removed_players_count > 0,
                },
                team.removed_players_count > 0,
            ),
        );

        return exportTeamsUrl.url() + '?' + params.toString();
    }

    function selectedPrintSections(
        printOptions: PrintSheets,
        allowRemoved: boolean,
    ): string {
        const selected: string[] = [];

        if (printOptions.all) {
            selected.push('all');
        }

        if (printOptions.gd) {
            selected.push('gd');
        }

        if (printOptions.sportQuota) {
            selected.push('sport_quota');
        }

        if (printOptions.coaches) {
            selected.push('coaches');
        }

        if (printOptions.removed && allowRemoved) {
            selected.push('removed');
        }

        return selected.length === 0 ? 'all' : selected.join(',');
    }

    function teamsPrintUrl(
        printOptions: PrintSheets = printSheets,
        report: 'roster' | 'sankhyatmak' = 'roster',
    ): string {
        const params = new URLSearchParams();

        appendFilters(params, filters);
        params.append(
            'print_sections',
            selectedPrintSections(printOptions, true),
        );

        if (report === 'sankhyatmak') {
            params.set('print_sections', 'all');
            params.append('report', report);
        }

        params.append('page_mode', printPageMode);

        return `/teams/print?${params.toString()}`;
    }

    function openSankhyatmakPrint() {
        const url = teamsPrintUrl(printSheets, 'sankhyatmak');
        const printWindow = window.open(url, '_blank', 'noopener,noreferrer');

        if (printWindow) {
            return;
        }

        toast.error(t('Popup blocked. Opening report in current tab.'));
        window.open(url, '_self');
    }

    function openPrintOptions(team: Team) {
        setPrintAllTeams(false);
        setTeamPrintTeam(team);
        setPrintSheets({
            all: true,
            gd: false,
            sportQuota: false,
            coaches: true,
            removed: team.removed_players_count > 0,
        });
        setPrintPageMode('landscape');
        setPrintDialogOpen(true);
    }

    function openAllTeamsPrintOptions() {
        setPrintAllTeams(true);
        setTeamPrintTeam(null);
        setPrintSheets({
            all: true,
            gd: false,
            sportQuota: false,
            coaches: true,
            removed: teams.data.some((team) => team.removed_players_count > 0),
        });
        setPrintPageMode('landscape');
        setPrintDialogOpen(true);
    }

    function openPrintTarget() {
        if (!teamPrintTeam && !printAllTeams) {
            return;
        }

        const hasRemovedPlayers = printAllTeams
            ? true
            : (teamPrintTeam?.removed_players_count ?? 0) > 0;
        const printSections: PrintSheets = {
            all: printSheets.all,
            gd: printSheets.gd,
            sportQuota: printSheets.sportQuota,
            coaches: printSheets.coaches,
            removed: hasRemovedPlayers && printSheets.removed,
        };

        if (
            !printSections.all &&
            !printSections.gd &&
            !printSections.sportQuota &&
            !printSections.coaches &&
            !printSections.removed
        ) {
            return;
        }

        const url =
            printAllTeams || !teamPrintTeam
                ? teamsPrintUrl(printSections)
                : teamPrintUrl(teamPrintTeam, printSections);
        const printWindow = window.open(url, '_blank', 'noopener,noreferrer');

        if (printWindow) {
            setPrintDialogOpen(false);
            setTeamPrintTeam(null);
            setPrintAllTeams(false);

            return;
        }

        toast.error(t('Popup blocked. Opening print view in current tab.'));
        window.open(url, '_self');

        setPrintDialogOpen(false);
        setTeamPrintTeam(null);
        setPrintAllTeams(false);
    }

    const hasActiveFilters = !!(
        filters.is_active ||
        filters.q ||
        filters.pno ||
        filters.sport_id ||
        filters.district_id ||
        filters.unit_id ||
        filters.location_type
    );
    const teamActiveTab = filters.is_active === '0' ? 'inactive' : 'active';
    const sessionItems = namedOptions(sessions);
    const statusTabs = [
        {
            value: 'active',
            label: t('Active teams'),
            href: listingUrl(
                indexUrl,
                { ...filters, is_active: undefined },
                pageSize,
            ),
        },
        {
            value: 'inactive',
            label: t('Inactive teams'),
            href: listingUrl(
                indexUrl,
                { ...filters, is_active: '0' },
                pageSize,
            ),
        },
    ];
    const locationTypeOptions = [
        { value: 'unit', label: t('Unit') },
        { value: 'district', label: t('District') },
    ];

    return (
        <>
            <Head title={t('Teams')} />

            <ListingLayout
                title={t('Teams')}
                description={t('Manage teams')}
                search={{
                    value: search,
                    onChange: setSearch,
                    placeholder: t('Search team or in-charge…'),
                }}
                actions={
                    <>
                        <Combobox
                            value={
                                filters.session_id ??
                                (selectedSessionId
                                    ? String(selectedSessionId)
                                    : '')
                            }
                            onValueChange={(value) => {
                                if (value) {
                                    changeSession(value);
                                }
                            }}
                            items={sessionItems}
                            placeholder={t('Session')}
                            searchPlaceholder={t('Search sessions…')}
                            emptyMessage={t('No sessions found.')}
                            className="h-8 w-40"
                        />
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setExportOpen(true)}
                        >
                            <Download className="mr-1.5 h-4 w-4" />
                            {selectedIds.size > 0
                                ? t('Export :n selected').replace(
                                      ':n',
                                      String(selectedIds.size),
                                  )
                                : t('Export teams')}
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={teams.total === 0}
                            onClick={openAllTeamsPrintOptions}
                        >
                            <Printer className="mr-1.5 h-4 w-4" />
                            {t('Print teams')}
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={teams.total === 0}
                            onClick={() => {
                                window.open(
                                    buildExportUrl('sankhyatmak'),
                                    '_self',
                                );
                            }}
                        >
                            <Download className="mr-1.5 h-4 w-4" />
                            {t('Export sankhyatmak')}
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={teams.total === 0}
                            onClick={openSankhyatmakPrint}
                        >
                            <Printer className="mr-1.5 h-4 w-4" />
                            {t('Print sankhyatmak')}
                        </Button>
                        <Button asChild size="sm">
                            <Link href={TeamController.create.url()}>
                                <Plus className="mr-1.5 h-4 w-4" />
                                {t('New team')}
                            </Link>
                        </Button>
                    </>
                }
                tabs={<ListingTabs value={teamActiveTab} tabs={statusTabs} />}
                filters={[
                    <OptionFilterPill
                        key="sport_id"
                        label={t('Sport')}
                        options={namedOptions(sports)}
                        value={filters.sport_id}
                        onChange={(value) => applyFilters({ sport_id: value })}
                        searchPlaceholder={t('Search sports…')}
                    />,
                    <OptionFilterPill
                        key="location_type"
                        label={t('Location')}
                        options={locationTypeOptions}
                        value={filters.location_type}
                        onChange={(value) =>
                            applyFilters({ location_type: value })
                        }
                    />,
                    <OptionFilterPill
                        key="district_id"
                        label={t('District')}
                        options={namedOptions(districts)}
                        value={filters.district_id}
                        onChange={(value) =>
                            applyFilters({ district_id: value })
                        }
                        searchPlaceholder={t('Search districts…')}
                    />,
                    <OptionFilterPill
                        key="unit_id"
                        label={t('Unit')}
                        options={namedOptions(units)}
                        value={filters.unit_id}
                        onChange={(value) => applyFilters({ unit_id: value })}
                        searchPlaceholder={t('Search units…')}
                    />,
                    <TextFilterPill
                        key="pno"
                        label={t('PNO')}
                        value={filters.pno ?? ''}
                        placeholder={t('Search by PNO…')}
                        onApply={(value) => applyFilters({ pno: value })}
                    />,
                ]}
                hasFilters={hasActiveFilters}
                onClearFilters={clearFilters}
                resultCount={teams.total}
                banner={
                    viewingArchivedSession &&
                    currentSession &&
                    selectedSession ? (
                        <div className="shrink-0 rounded-md border border-amber-500/25 bg-amber-500/10 px-3 py-2 text-sm text-amber-900 dark:border-amber-400/30 dark:text-amber-200">
                            <div className="flex items-center gap-2">
                                <CalendarDays className="h-4 w-4 text-amber-600 dark:text-amber-300" />
                                <span className="font-medium">
                                    {t('Archived roster view')}
                                </span>
                                <span>·</span>
                                <span>{selectedSession?.name}</span>
                                <span>·</span>
                                <span>
                                    {t('Current session')}:{' '}
                                    {currentSession.name}
                                </span>
                            </div>
                        </div>
                    ) : null
                }
                footer={
                    <ListingPagination
                        paginator={teams}
                        itemLabel={t('teams')}
                        rowsPerPage={perPage}
                        className="shrink-0 shadow-sm"
                    />
                }
            >
                <TeamsTable
                    teams={teams}
                    hasActiveFilters={hasActiveFilters}
                    selectedIds={selectedIds}
                    onToggleRow={toggleRow}
                    onTogglePage={togglePage}
                    onQuickView={openQuickView}
                    onOpenIncharge={setInchargeTeam}
                    onPrint={openPrintOptions}
                    showUrl={teamShowUrl}
                    exportUrl={teamExportUrl}
                />
            </ListingLayout>

            <ExportDialog
                open={exportOpen}
                onOpenChange={setExportOpen}
                selectedIds={selectedIds}
                teams={teams}
                exportSheets={exportSheets}
                setExportSheets={setExportSheets}
                buildExportUrl={buildExportUrl}
                t={t}
            />
            <TeamPrintDialog
                open={printDialogOpen}
                onOpenChange={setPrintDialogOpen}
                team={teamPrintTeam}
                isBulk={printAllTeams}
                hasRemovedPlayers={
                    printAllTeams
                        ? teams.data.some(
                              (team) => team.removed_players_count > 0,
                          )
                        : undefined
                }
                printSheets={printSheets}
                setPrintSheets={setPrintSheets}
                printPageMode={printPageMode}
                setPrintPageMode={setPrintPageMode}
                onConfirm={openPrintTarget}
                t={t}
            />
            <InchargeDialog
                team={inchargeTeam}
                onClose={() => setInchargeTeam(null)}
                t={t}
            />
            <TeamQuickView
                teamId={quickViewId}
                open={quickViewId !== null}
                sessionId={quickViewSessionId}
                sessionName={quickViewSessionName}
                historical={quickViewHistoricalSession}
                onClose={() => {
                    setQuickViewId(null);
                    setQuickViewSessionId(null);
                    setQuickViewSessionName(null);
                    setQuickViewHistoricalSession(false);
                }}
            />
        </>
    );
}

TeamsIndex.layout = {
    breadcrumbs: [{ title: 'Teams', href: TeamController.index.url() }],
};

function InchargeDialog({
    team,
    onClose,
    t,
}: {
    team: Team | null;
    onClose: () => void;
    t: (key: string) => string;
}) {
    const assignment = team?.current_incharge_assignment ?? null;
    const displayName = assignment?.full_name ?? team?.in_charge ?? null;

    return (
        <Dialog
            open={team !== null}
            onOpenChange={(open) => {
                if (!open) {
                    onClose();
                }
            }}
        >
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>{t('In-charge details')}</DialogTitle>
                    <DialogDescription>
                        {team?.name ?? t('Team')}
                    </DialogDescription>
                </DialogHeader>

                {team && (
                    <div className="space-y-4">
                        <div className="rounded-lg border bg-indigo-50/70 dark:bg-slate-900">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-lg font-semibold">
                                        {displayName ?? t('Unassigned')}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {assignment?.designation ??
                                            assignment?.rank ??
                                            ''}
                                    </p>
                                </div>
                                <Badge className="bg-indigo-600 text-white">
                                    {assignment ? t('Current') : t('Legacy')}
                                </Badge>
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="flex items-start gap-2 rounded-lg border p-3">
                                <IdCard className="mt-0.5 h-4 w-4 text-sky-600 dark:text-sky-300" />
                                <div>
                                    <p className="text-xs text-muted-foreground">
                                        {t('PNO')}
                                    </p>
                                    <p className="font-medium">
                                        {assignment?.pno ?? ''}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-2 rounded-lg border p-3">
                                <ShieldCheck className="mt-0.5 h-4 w-4 text-emerald-600 dark:text-emerald-300" />
                                <div>
                                    <p className="text-xs text-muted-foreground">
                                        {t('Rank')}
                                    </p>
                                    <p className="font-medium">
                                        {assignment?.rank ?? ''}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-2 rounded-lg border p-3">
                                <Phone className="mt-0.5 h-4 w-4 text-orange-600 dark:text-orange-300" />
                                <div>
                                    <p className="text-xs text-muted-foreground">
                                        {t('Mobile')}
                                    </p>
                                    <p className="font-medium">
                                        {assignment?.mobile ?? ''}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-2 rounded-lg border p-3">
                                <Mail className="mt-0.5 h-4 w-4 text-rose-600 dark:text-rose-300" />
                                <div>
                                    <p className="text-xs text-muted-foreground">
                                        {t('Email')}
                                    </p>
                                    <p className="font-medium break-all">
                                        {assignment?.email ?? ''}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="grid gap-2 rounded-lg border p-3 text-sm">
                            <div className="flex items-center justify-between gap-3">
                                <span className="text-muted-foreground">
                                    {t('Assigned on')}
                                </span>
                                <span className="font-medium">
                                    {assignment?.assigned_at ?? ''}
                                </span>
                            </div>
                            <div className="flex items-start justify-between gap-3">
                                <span className="text-muted-foreground">
                                    {t('Reason')}
                                </span>
                                <span className="text-right font-medium">
                                    {assignment?.assignment_reason ?? ''}
                                </span>
                            </div>
                            <div className="flex items-start justify-between gap-3">
                                <span className="text-muted-foreground">
                                    {t('Remarks')}
                                </span>
                                <span className="text-right font-medium">
                                    {assignment?.remarks ?? ''}
                                </span>
                            </div>
                        </div>
                    </div>
                )}

                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>
                        {t('Close')}
                    </Button>
                    {team && (
                        <Button asChild>
                            <Link href={TeamController.show.url(team.id)}>
                                <Eye className="mr-1.5 h-4 w-4" />
                                {t('Open team')}
                            </Link>
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function ExportDialog({
    open,
    onOpenChange,
    selectedIds,
    teams,
    exportSheets,
    setExportSheets,
    buildExportUrl,
    t,
}: {
    open: boolean;
    onOpenChange: (v: boolean) => void;
    selectedIds: Set<number>;
    teams: PaginatedTeams;
    exportSheets: PrintSheets;
    setExportSheets: Dispatch<SetStateAction<PrintSheets>>;
    buildExportUrl: () => string;
    t: (key: string) => string;
}) {
    const hasRemovedPlayers = teams.data.some(
        (team) => team.removed_players_count > 0,
    );
    const hasSelectedSection =
        exportSheets.all ||
        exportSheets.gd ||
        exportSheets.sportQuota ||
        exportSheets.coaches ||
        (hasRemovedPlayers && exportSheets.removed);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{t('Export teams')}</DialogTitle>
                    <DialogDescription>
                        {selectedIds.size > 0
                            ? t('Exporting :n selected teams.').replace(
                                  ':n',
                                  String(selectedIds.size),
                              )
                            : t('Exporting all :count teams.').replace(
                                  ':count',
                                  String(teams.total),
                              )}
                    </DialogDescription>
                </DialogHeader>
                <div className="min-h-0 flex-1 overflow-y-auto py-2">
                    <p className="mb-3 text-sm font-medium">
                        {t('Select roster sections')}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="export-section-active"
                                checked={exportSheets.all}
                                onCheckedChange={(checked) =>
                                    setExportSheets((prev) => ({
                                        ...prev,
                                        all: Boolean(checked),
                                    }))
                                }
                            />
                            <Label htmlFor="export-section-active">
                                {t('Active players')}
                            </Label>
                        </div>
                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="export-section-gd"
                                checked={exportSheets.gd}
                                onCheckedChange={(checked) =>
                                    setExportSheets((prev) => ({
                                        ...prev,
                                        gd: Boolean(checked),
                                    }))
                                }
                            />
                            <Label htmlFor="export-section-gd">
                                {playerCategoryLabel('GD', t)}
                            </Label>
                        </div>
                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="export-section-sport-quota"
                                checked={exportSheets.sportQuota}
                                onCheckedChange={(checked) =>
                                    setExportSheets((prev) => ({
                                        ...prev,
                                        sportQuota: Boolean(checked),
                                    }))
                                }
                            />
                            <Label htmlFor="export-section-sport-quota">
                                {t('Sport quota')}
                            </Label>
                        </div>
                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="export-section-coaches"
                                checked={exportSheets.coaches}
                                onCheckedChange={(checked) =>
                                    setExportSheets((prev) => ({
                                        ...prev,
                                        coaches: Boolean(checked),
                                    }))
                                }
                            />
                            <Label htmlFor="export-section-coaches">
                                {t('Coaches')}
                            </Label>
                        </div>
                        {hasRemovedPlayers && (
                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="export-section-removed"
                                    checked={exportSheets.removed}
                                    onCheckedChange={(checked) =>
                                        setExportSheets((prev) => ({
                                            ...prev,
                                            removed: Boolean(checked),
                                        }))
                                    }
                                />
                                <Label htmlFor="export-section-removed">
                                    {t('Removed players')}
                                </Label>
                            </div>
                        )}
                    </div>
                </div>
                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                    >
                        {t('Cancel')}
                    </Button>
                    <Button
                        disabled={!hasSelectedSection}
                        onClick={() => {
                            window.location.href = buildExportUrl();
                            onOpenChange(false);
                        }}
                    >
                        <Download className="mr-1.5 h-4 w-4" />
                        {t('Download Excel')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function TeamPrintDialog({
    open,
    onOpenChange,
    team,
    isBulk = false,
    hasRemovedPlayers: hasRemovedPlayersOverride,
    printSheets,
    setPrintSheets,
    printPageMode,
    setPrintPageMode,
    onConfirm,
    t,
}: {
    open: boolean;
    onOpenChange: (value: boolean) => void;
    team: Team | null;
    isBulk?: boolean;
    hasRemovedPlayers?: boolean;
    printSheets: PrintSheets;
    setPrintSheets: Dispatch<SetStateAction<PrintSheets>>;
    printPageMode: PrintPageMode;
    setPrintPageMode: Dispatch<SetStateAction<PrintPageMode>>;
    onConfirm: () => void;
    t: (key: string) => string;
}) {
    const hasRemovedPlayers =
        hasRemovedPlayersOverride ?? (team?.removed_players_count ?? 0) > 0;
    const disabled =
        !printSheets.all &&
        !printSheets.gd &&
        !printSheets.sportQuota &&
        !printSheets.coaches &&
        !(hasRemovedPlayers && printSheets.removed);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {isBulk ? t('Print teams') : t('Print team')}
                    </DialogTitle>
                    <DialogDescription>
                        {t('Select what you want to print.')}
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-3 py-2">
                    <p className="text-sm font-medium">
                        {isBulk
                            ? t('All teams in selected session')
                            : team?.name
                              ? team.name
                              : t('Team')}
                    </p>
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="team-print-all"
                                checked={printSheets.all}
                                onCheckedChange={(checked) =>
                                    setPrintSheets((prev) => ({
                                        ...prev,
                                        all: Boolean(checked),
                                    }))
                                }
                            />
                            <Label htmlFor="team-print-all">
                                {t('Active players')}
                            </Label>
                        </div>
                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="team-print-gd"
                                checked={printSheets.gd}
                                onCheckedChange={(checked) =>
                                    setPrintSheets((prev) => ({
                                        ...prev,
                                        gd: Boolean(checked),
                                    }))
                                }
                            />
                            <Label htmlFor="team-print-gd">
                                {playerCategoryLabel('GD', t)}
                            </Label>
                        </div>
                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="team-print-sport-quota"
                                checked={printSheets.sportQuota}
                                onCheckedChange={(checked) =>
                                    setPrintSheets((prev) => ({
                                        ...prev,
                                        sportQuota: Boolean(checked),
                                    }))
                                }
                            />
                            <Label htmlFor="team-print-sport-quota">
                                {t('Sport quota')}
                            </Label>
                        </div>
                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="team-print-coaches"
                                checked={printSheets.coaches}
                                onCheckedChange={(checked) =>
                                    setPrintSheets((prev) => ({
                                        ...prev,
                                        coaches: Boolean(checked),
                                    }))
                                }
                            />
                            <Label htmlFor="team-print-coaches">
                                {t('Coaches')}
                            </Label>
                        </div>
                        {hasRemovedPlayers && (
                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="team-print-removed"
                                    checked={printSheets.removed}
                                    onCheckedChange={(checked) =>
                                        setPrintSheets((prev) => ({
                                            ...prev,
                                            removed: Boolean(checked),
                                        }))
                                    }
                                />
                                <Label htmlFor="team-print-removed">
                                    {t('Removed players')}
                                </Label>
                            </div>
                        )}
                    </div>
                    <div className="space-y-2 pt-2">
                        <p className="text-sm font-medium">{t('Page mode')}</p>
                        <div className="flex items-center gap-4">
                            <label className="inline-flex items-center gap-1.5 text-sm">
                                <input
                                    type="radio"
                                    name="team-print-page-mode"
                                    value="portrait"
                                    checked={printPageMode === 'portrait'}
                                    onChange={() =>
                                        setPrintPageMode('portrait')
                                    }
                                />
                                <span>{t('Portrait')}</span>
                            </label>
                            <label className="inline-flex items-center gap-1.5 text-sm">
                                <input
                                    type="radio"
                                    name="team-print-page-mode"
                                    value="landscape"
                                    checked={printPageMode === 'landscape'}
                                    onChange={() =>
                                        setPrintPageMode('landscape')
                                    }
                                />
                                <span>{t('Landscape')}</span>
                            </label>
                        </div>
                    </div>
                </div>
                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                    >
                        {t('Cancel')}
                    </Button>
                    <Button disabled={disabled} onClick={onConfirm}>
                        <Printer className="mr-1.5 h-4 w-4" />
                        {t('Print')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
