import { Head, Link, router } from '@inertiajs/react';
import type {
    OnChangeFn,
    RowSelectionState,
    SortingState,
} from '@tanstack/react-table';
import { Download, Plus, Printer } from 'lucide-react';
import { useCallback, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import CoachController, {
    print as printCoachesUrl,
} from '@/actions/App/Http/Controllers/CoachController';
import { index as exportCoachesUrl } from '@/actions/App/Http/Controllers/CoachExportController';
import { ActiveCoachesTable } from '@/components/coaches/active-coaches-table';
import type {
    PaginatedCoaches,
    SportOption,
} from '@/components/coaches/coach-listing-types';
import { InactiveCoachesTable } from '@/components/coaches/inactive-coaches-table';
import {
    OptionFilterPill,
    TextFilterPill,
    namedOptions,
} from '@/components/data-table/filter-pill';
import { ListingLayout } from '@/components/data-table/listing-layout';
import { ListingTabs } from '@/components/data-table/listing-tabs';
import { ListingPagination } from '@/components/listing-pagination';
import { Button } from '@/components/ui/button';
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
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    appendFilters,
    listingUrl,
    useDebouncedSearch,
    useListingFilters,
} from '@/hooks/use-listing-filters';
import { useTranslation } from '@/hooks/use-translation';
import { genderLabel } from '@/lib/coach';
import { openInNewTab } from '@/lib/open-in-new-tab';

type Filters = {
    status_scope?: 'active' | 'inactive' | 'player_coaches';
    q?: string;
    blood_group?: string;
    coach_status?: string;
    email?: string;
    gender?: string;
    has_certification?: string;
    certification_name?: string;
    certification_type?: string;
    sport_id?: string;
    has_active_assignment?: string;
    assignment_role?: string;
};

const STATUS_TABS = [
    { value: 'active', label: 'Active coaches' },
    { value: 'inactive', label: 'Inactive coaches' },
    { value: 'player_coaches', label: 'Player-Coaches' },
] as const;

type ReportAction = 'print' | 'export';
type PrintOrientation = 'portrait' | 'landscape';

/**
 * The status tab decides the assignment filter: active coaches have a current
 * assignment, inactive ones do not, and player-coaches can be either.
 */
function withAssignmentScope(
    filters: Filters,
    statusScope: NonNullable<Filters['status_scope']>,
): Filters {
    const assignmentByScope = {
        active: 'true',
        inactive: 'false',
        player_coaches: undefined,
    };

    return {
        ...filters,
        status_scope: statusScope,
        has_active_assignment: assignmentByScope[statusScope],
    };
}

export default function CoachesIndex({
    coaches,
    filters,
    sort,
    sports,
    activeCoachCount,
    inactiveCoachCount,
    playerCoachCount,
    certificateTypes,
    genders,
    perPage,
}: {
    coaches: PaginatedCoaches;
    filters: Filters;
    sort?: string | null;
    sports: SportOption[];
    activeCoachCount: number;
    inactiveCoachCount: number;
    playerCoachCount: number;
    certificateTypes: string[];
    genders: string[];
    perPage: number;
}) {
    const { t } = useTranslation();

    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [previousStatusScope, setPreviousStatusScope] = useState(
        filters.status_scope ?? 'active',
    );
    const [reportAction, setReportAction] = useState<ReportAction | null>(null);
    const [printOrientation, setPrintOrientation] =
        useState<PrintOrientation>('landscape');
    const activeStatusScope = filters.status_scope ?? 'active';
    const currentSort = sort ?? undefined;
    const sortingState: SortingState = currentSort
        ? [
              {
                  id: currentSort.startsWith('-')
                      ? currentSort.slice(1)
                      : currentSort,
                  desc: currentSort.startsWith('-'),
              },
          ]
        : [];
    const selectedIds = Object.keys(rowSelection).filter(
        (id) => rowSelection[id],
    );
    const isInactiveTab =
        activeStatusScope === 'inactive' ||
        activeStatusScope === 'player_coaches';
    const indexUrl = CoachController.index.url();
    const listParams = {
        per_page: String(perPage),
        ...(currentSort && { sort: currentSort }),
    };
    const { apply } = useListingFilters(indexUrl, listParams);
    const currentFilters = withAssignmentScope(filters, activeStatusScope);
    const applyFilters = (patch: Partial<Filters>) =>
        apply(withAssignmentScope({ ...filters, ...patch }, activeStatusScope));
    const [search, setSearch] = useDebouncedSearch(filters.q, (q) =>
        applyFilters({ q }),
    );

    const handleSortingChange: OnChangeFn<SortingState> = (updater) => {
        const next =
            typeof updater === 'function' ? updater(sortingState) : updater;
        const params: Record<string, string> = { per_page: String(perPage) };

        if (next[0]) {
            params.sort = `${next[0].desc ? '-' : ''}${next[0].id}`;
        }

        router.get(
            listingUrl(indexUrl, currentFilters, params),
            {},
            { preserveState: true, replace: true },
        );
    };

    const handleRowSelectionChange: OnChangeFn<RowSelectionState> = useCallback(
        (updater) => {
            setRowSelection((previous) =>
                typeof updater === 'function' ? updater(previous) : updater,
            );
        },
        [],
    );

    if (activeStatusScope !== previousStatusScope) {
        setPreviousStatusScope(activeStatusScope);
        setRowSelection({});
    }

    function buildExportUrl(): string {
        const params = new URLSearchParams();

        if (selectedIds.length > 0) {
            selectedIds.forEach((id) => params.append('ids[]', id));
        } else {
            appendFilters(params, currentFilters);
        }

        return `${exportCoachesUrl.url()}?${params.toString()}`;
    }

    function buildPrintUrl(): string {
        return listingUrl(printCoachesUrl.url(), currentFilters, {
            orientation: printOrientation,
        });
    }

    function handlePrint() {
        openInNewTab(buildPrintUrl());
    }

    const hasActiveFilters = !!(
        filters.q ||
        filters.blood_group ||
        filters.coach_status ||
        filters.gender ||
        filters.has_certification ||
        filters.certification_name ||
        filters.certification_type ||
        filters.sport_id ||
        filters.assignment_role
    );

    const bloodGroupOptions = [
        'A+',
        'A-',
        'B+',
        'B-',
        'O+',
        'O-',
        'AB+',
        'AB-',
    ].map((value) => ({ value, label: value }));
    const genderOptions = genders.map((gender) => ({
        value: gender,
        label: genderLabel(gender, t),
    }));
    const certificationOptions = [
        { value: 'true', label: t('Has certification') },
        { value: 'false', label: t('No certification') },
    ];
    const certificateTypeOptions = certificateTypes.map((certType) => ({
        value: certType,
        label: t(certType),
    }));
    const sportOptions = namedOptions(sports);
    const assignmentOptions = [
        { value: 'true', label: t('Has active assignment') },
        { value: 'false', label: t('No active assignment') },
    ];
    const tabCounts = {
        active: activeCoachCount,
        inactive: inactiveCoachCount,
        player_coaches: playerCoachCount,
    };
    const statusTabs = STATUS_TABS.map((tab) => ({
        value: tab.value,
        label: t(tab.label),
        count: tabCounts[tab.value],
        href: listingUrl(indexUrl, withAssignmentScope(filters, tab.value), {
            per_page: String(perPage),
        }),
    }));

    function clearAllFilters(): void {
        setRowSelection({});
        router.get(
            listingUrl(
                indexUrl,
                { status_scope: activeStatusScope },
                { per_page: String(perPage) },
            ),
            {},
            { preserveState: true, replace: true },
        );
    }

    return (
        <>
            <Head title={t('Coaches')} />

            <ListingLayout
                title={t('Coaches')}
                description={t(
                    'Review coach profiles, assignments, and roster exports.',
                )}
                search={{
                    value: search,
                    onChange: setSearch,
                    placeholder: t('Search coaches…'),
                }}
                actions={
                    <>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setReportAction('print')}
                        >
                            <Printer className="mr-1.5 h-4 w-4" />
                            {t('Print')}
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setReportAction('export')}
                        >
                            <Download className="mr-1.5 h-4 w-4" />
                            {selectedIds.length > 0
                                ? t('Export :n selected').replace(
                                      ':n',
                                      String(selectedIds.length),
                                  )
                                : t('Export coaches')}
                        </Button>
                        <Button asChild size="sm">
                            <Link href={CoachController.create.url()}>
                                <Plus className="mr-1.5 h-4 w-4" />
                                {t('New coach')}
                            </Link>
                        </Button>
                    </>
                }
                tabs={
                    <ListingTabs value={activeStatusScope} tabs={statusTabs} />
                }
                filters={[
                    <OptionFilterPill
                        key="blood_group"
                        label={t('Blood group')}
                        options={bloodGroupOptions}
                        value={filters.blood_group}
                        onChange={(value) =>
                            applyFilters({ blood_group: value })
                        }
                    />,
                    <OptionFilterPill
                        key="gender"
                        label={t('Gender')}
                        options={genderOptions}
                        value={filters.gender}
                        onChange={(value) => applyFilters({ gender: value })}
                    />,
                    <OptionFilterPill
                        key="has_certification"
                        label={t('Certification')}
                        options={certificationOptions}
                        value={filters.has_certification}
                        onChange={(value) =>
                            applyFilters({ has_certification: value })
                        }
                    />,
                    <OptionFilterPill
                        key="sport_id"
                        label={t('Sport')}
                        options={sportOptions}
                        value={filters.sport_id}
                        onChange={(value) => applyFilters({ sport_id: value })}
                        searchPlaceholder={t('Search sports…')}
                    />,
                    <OptionFilterPill
                        key="certification_type"
                        label={t('Certificate type')}
                        options={certificateTypeOptions}
                        value={filters.certification_type}
                        onChange={(value) =>
                            applyFilters({ certification_type: value })
                        }
                        searchPlaceholder={t('Search certificate types…')}
                    />,
                    <TextFilterPill
                        key="certification_name"
                        label={t('Certificate name')}
                        value={filters.certification_name ?? ''}
                        placeholder={t('Certification name')}
                        onApply={(value) =>
                            applyFilters({ certification_name: value })
                        }
                    />,
                    <OptionFilterPill
                        key="has_active_assignment"
                        label={t('Assignment')}
                        options={assignmentOptions}
                        value={filters.has_active_assignment}
                        onChange={(value) =>
                            applyFilters({ has_active_assignment: value })
                        }
                    />,
                ]}
                hasFilters={hasActiveFilters}
                onClearFilters={clearAllFilters}
                resultCount={coaches.total}
                footer={
                    <ListingPagination
                        paginator={coaches}
                        itemLabel={t('coaches')}
                        rowsPerPage={perPage}
                        className="shrink-0 shadow-sm"
                    />
                }
            >
                {isInactiveTab ? (
                    <InactiveCoachesTable
                        coaches={coaches}
                        hasActiveFilters={hasActiveFilters}
                        sorting={sortingState}
                        onSortingChange={handleSortingChange}
                        rowSelection={rowSelection}
                        onRowSelectionChange={handleRowSelectionChange}
                        t={t}
                    />
                ) : (
                    <ActiveCoachesTable
                        coaches={coaches.data}
                        sports={sports}
                        fromIndex={coaches.from}
                        hasActiveFilters={hasActiveFilters}
                        rowSelection={rowSelection}
                        onRowSelectionChange={handleRowSelectionChange}
                        t={t}
                    />
                )}
            </ListingLayout>

            <ExportDialog
                action={reportAction}
                open={reportAction !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setReportAction(null);
                    }
                }}
                selectedIds={selectedIds}
                coaches={coaches}
                printOrientation={printOrientation}
                setPrintOrientation={setPrintOrientation}
                buildExportUrl={buildExportUrl}
                onPrint={handlePrint}
                t={t}
            />
        </>
    );
}

CoachesIndex.layout = {
    breadcrumbs: [{ title: 'Coaches', href: CoachController.index.url() }],
};

function ExportDialog({
    action,
    open,
    onOpenChange,
    selectedIds,
    coaches,
    printOrientation,
    setPrintOrientation,
    buildExportUrl,
    onPrint,
    t,
}: {
    action: ReportAction | null;
    open: boolean;
    onOpenChange: (v: boolean) => void;
    selectedIds: string[];
    coaches: PaginatedCoaches;
    printOrientation: PrintOrientation;
    setPrintOrientation: Dispatch<SetStateAction<PrintOrientation>>;
    buildExportUrl: () => string;
    onPrint: () => void;
    t: (key: string) => string;
}) {
    const isPrint = action === 'print';

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {isPrint ? t('Print coaches') : t('Export coaches')}
                    </DialogTitle>
                    <DialogDescription>
                        {isPrint
                            ? t(
                                  'Printing all :count filtered coaches.',
                              ).replace(':count', String(coaches.total))
                            : selectedIds.length > 0
                              ? t('Exporting :n selected coaches.').replace(
                                    ':n',
                                    String(selectedIds.length),
                                )
                              : t('Exporting all :count coaches.').replace(
                                    ':count',
                                    String(coaches.total),
                                )}
                    </DialogDescription>
                </DialogHeader>
                <div className="min-h-0 flex-1 overflow-y-auto py-2">
                    {isPrint ? (
                        <div className="mt-5 space-y-2">
                            <Label htmlFor="print-orientation">
                                {t('Print orientation')}
                            </Label>
                            <Select
                                value={printOrientation}
                                onValueChange={(value) =>
                                    setPrintOrientation(
                                        value as PrintOrientation,
                                    )
                                }
                            >
                                <SelectTrigger id="print-orientation">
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
                    ) : null}
                </div>
                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                    >
                        {t('Cancel')}
                    </Button>
                    {isPrint ? (
                        <Button
                            onClick={() => {
                                onPrint();
                                onOpenChange(false);
                            }}
                        >
                            <Printer className="mr-1.5 h-4 w-4" />
                            {t('Print')}
                        </Button>
                    ) : (
                        <Button
                            onClick={() => {
                                window.location.href = buildExportUrl();
                                onOpenChange(false);
                            }}
                        >
                            <Download className="mr-1.5 h-4 w-4" />
                            {t('Download Excel')}
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
