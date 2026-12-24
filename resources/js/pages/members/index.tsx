import { Head, Link, usePage } from '@inertiajs/react';
import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { Download, Plus, Printer, Upload } from 'lucide-react';
import { useCallback, useState } from 'react';
import MemberController from '@/actions/App/Http/Controllers/MemberController';
import {
    index as exportMembersUrl,
    print as printMembersUrl,
} from '@/actions/App/Http/Controllers/MemberExportController';
import {
    FilterPill,
    OptionFilterPill,
    namedOptions,
} from '@/components/data-table/filter-pill';
import { ListingLayout } from '@/components/data-table/listing-layout';
import { ListingTabs } from '@/components/data-table/listing-tabs';
import { ListingPagination } from '@/components/listing-pagination';
import { MemberImportDialog } from '@/components/members/member-import-dialog';
import type {
    MasterOption,
    PaginatedMembers,
    SportOption,
} from '@/components/members/member-listing-types';
import { MemberQuickView } from '@/components/members/member-quick-view';
import { MembersTable } from '@/components/members/members-table';
import { OptionMultiSelect } from '@/components/option-multi-select';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    appendFilters,
    listingUrl,
    useDebouncedSearch,
    useListingFilters,
} from '@/hooks/use-listing-filters';
import { useTranslation } from '@/hooks/use-translation';
import { PLAYER_CATEGORIES, playerCategoryLabel } from '@/lib/player-category';

type UnitOption = { id: number; name: string };
type DistrictOption = { id: number; name: string };
type LevelOption = { code: string; label_en: string; label_hi: string };

type Filters = {
    q?: string;
    status_scope?: 'active' | 'inactive' | 'archived';
    current_status?: string;
    player_category?: string;
    player_level?: string;
    rank?: string;
    current_unit_id?: string;
    home_district_id?: string;
    posting_district_id?: string;
    gender?: string;
    blood_group?: string;
    sport_id?: string;
    sport_ids?: string[];
    joining_year_from?: string;
    joining_year_to?: string;
};

const ALL_COLUMNS: { key: string; label: string }[] = [
    { key: 'pno', label: 'PNO' },
    { key: 'full_name', label: 'Name' },
    { key: 'father_name', label: "Father's name" },
    { key: 'gender', label: 'Gender' },
    { key: 'dob', label: 'Date of birth' },
    { key: 'rank', label: 'Rank' },
    { key: 'mobile', label: 'Mobile' },
    { key: 'player_category', label: 'Category' },
    { key: 'player_level', label: 'Level' },
    { key: 'home_district', label: 'Home district' },
    { key: 'posting_district', label: 'Posting' },
    { key: 'joining_date', label: 'Joining date' },
    { key: 'blood_group', label: 'Blood group' },
    { key: 'caste', label: 'Caste' },
    { key: 'initial_rank', label: 'Initial rank' },
    { key: 'playable_sports', label: 'Playable sports' },
    { key: 'promotion_date', label: 'Promotion date' },
    { key: 'team_since', label: 'Team since' },
];

// Core set pre-selected for export/print — all 18 columns squeeze an A4
// page; users can widen the selection in the column picker.
const DEFAULT_EXPORT_COLUMNS = [
    'pno',
    'full_name',
    'father_name',
    'gender',
    'dob',
    'rank',
    'mobile',
    'player_category',
    'player_level',
    'home_district',
    'playable_sports',
];

const GENDER_OPTIONS: { value: string; label: string }[] = [
    { value: 'M', label: 'Male' },
    { value: 'F', label: 'Female' },
    { value: 'O', label: 'Other gender' },
];
const BLOOD_GROUP_OPTIONS = [
    'A+',
    'A-',
    'B+',
    'B-',
    'AB+',
    'AB-',
    'O+',
    'O-',
] as const;
const STATUS_TABS = [
    { value: 'active', label: 'Active members' },
    { value: 'inactive', label: 'Inactive members' },
    { value: 'archived', label: 'Archived members' },
] as const;

export default function MembersIndex({
    members,
    filters,
    levels,
    units,
    districts,
    sports,
    ranks,
    totalCount,
    statusCounts,
    perPage,
}: {
    members: PaginatedMembers;
    filters: Filters;
    levels: LevelOption[];
    units: UnitOption[];
    districts: DistrictOption[];
    sports: SportOption[];
    ranks: MasterOption[];
    totalCount: number;
    statusCounts: { active: number; inactive: number; archived?: number };
    perPage: number;
}) {
    const { t } = useTranslation();
    const { locale, auth } = usePage().props as {
        locale: string;
        auth: {
            permissions: string[];
            user: { organization_id: number } | null;
        };
    };
    const canImport = auth.permissions.includes('imports.run');
    const canDeleteMember = auth.permissions.includes('members.delete');
    const canRestoreMember =
        auth.permissions.includes('members.restore') ||
        auth.permissions.includes('members.delete') ||
        auth.permissions.includes('members.update');
    const organizationId = auth.user?.organization_id ?? null;

    const levelLabel = useCallback(
        (code: string | null | undefined): string =>
            code
                ? (levels.find((l) => l.code === code) ?? {
                      code,
                      label_en: code,
                      label_hi: code,
                  })[locale === 'en' ? 'label_en' : 'label_hi']
                : '',
        [locale, levels],
    );

    const indexUrl = MemberController.index.url();
    const pageSize = { per_page: String(perPage) };
    const { apply, clear } = useListingFilters(indexUrl, pageSize);
    const applyFilters = (patch: Partial<Filters>) => apply(filters, patch);
    const [search, setSearch] = useDebouncedSearch(filters.q, (q) =>
        applyFilters({ q }),
    );
    const [exportOpen, setExportOpen] = useState(false);
    const [importOpen, setImportOpen] = useState(false);
    const [selectedColumns, setSelectedColumns] = useState<string[]>(
        DEFAULT_EXPORT_COLUMNS,
    );
    const [quickViewId, setQuickViewId] = useState<number | null>(null);

    // Row selection — persists across pagination pages
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const selectedIds = Object.keys(rowSelection).filter(
        (id) => rowSelection[id],
    );
    const handleRowSelectionChange: OnChangeFn<RowSelectionState> = useCallback(
        (updater) => {
            setRowSelection((previous) =>
                typeof updater === 'function' ? updater(previous) : updater,
            );
        },
        [],
    );

    // Local draft for joining year (applied on blur/enter only to avoid spamming requests)
    const [yearFrom, setYearFrom] = useState(filters.joining_year_from ?? '');
    const [yearTo, setYearTo] = useState(filters.joining_year_to ?? '');
    const selectedSportIds =
        filters.sport_ids ?? (filters.sport_id ? [filters.sport_id] : []);
    const activeStatusScope =
        filters.status_scope ??
        (filters.current_status && filters.current_status !== 'ACTIVE'
            ? 'inactive'
            : 'active');

    const getMemberShowUrl = useCallback(
        (id: number, isArchived?: boolean) => {
            const scope =
                isArchived || activeStatusScope === 'archived'
                    ? 'archived'
                    : activeStatusScope !== 'active'
                      ? activeStatusScope
                      : undefined;

            return MemberController.show.url(
                id,
                scope ? { query: { status_scope: scope } } : undefined,
            );
        },
        [activeStatusScope],
    );

    const activeFilterCount = [
        filters.player_category,
        filters.player_level,
        filters.rank,
        filters.current_unit_id,
        filters.home_district_id,
        filters.posting_district_id,
        filters.gender,
        filters.blood_group,
        selectedSportIds.length > 0 ? 'sports' : undefined,
        filters.joining_year_from,
        filters.joining_year_to,
    ].filter(Boolean).length;
    const hasAnyFilter = !!filters.q || activeFilterCount > 0;

    function clearAll() {
        setYearFrom('');
        setYearTo('');
        setRowSelection({});
        clear();
    }

    /** Export and print the selected rows, or everything matching the filters. */
    function buildReportUrl(reportUrl: string): string {
        const params = new URLSearchParams();

        if (selectedIds.length > 0) {
            selectedIds.forEach((id) => params.append('ids[]', id));
        } else {
            appendFilters(params, filters);
        }

        selectedColumns.forEach((column) => params.append('columns[]', column));

        return `${reportUrl}?${params.toString()}`;
    }

    const statusTabs = STATUS_TABS.map((tab) => ({
        value: tab.value,
        label: t(tab.label),
        count: statusCounts[tab.value],
        href: listingUrl(
            indexUrl,
            { ...filters, status_scope: tab.value, current_status: undefined },
            pageSize,
        ),
    }));
    const districtOptions = namedOptions(districts);

    return (
        <>
            <Head title={t('Members')} />

            <ListingLayout
                title={t('Members')}
                description={t('Manage athlete roster')}
                search={{
                    value: search,
                    onChange: setSearch,
                    placeholder: t('Search members…'),
                }}
                actions={
                    <>
                        {canImport && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setImportOpen(true)}
                            >
                                <Upload className="mr-1.5 h-4 w-4" />
                                {t('Import')}
                            </Button>
                        )}
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setExportOpen(true)}
                        >
                            <Download className="mr-1.5 h-4 w-4" />
                            {selectedIds.length > 0
                                ? t('Export :n selected').replace(
                                      ':n',
                                      String(selectedIds.length),
                                  )
                                : t('Export')}
                        </Button>
                        <Button asChild size="sm">
                            <Link href={MemberController.create.url()}>
                                <Plus className="mr-1.5 h-4 w-4" />
                                {t('New member')}
                            </Link>
                        </Button>
                    </>
                }
                tabs={
                    <ListingTabs value={activeStatusScope} tabs={statusTabs} />
                }
                filters={[
                    <OptionFilterPill
                        key="player_category"
                        label={t('Category')}
                        options={PLAYER_CATEGORIES.map((category) => ({
                            value: category,
                            label: playerCategoryLabel(category, t),
                        }))}
                        value={filters.player_category}
                        onChange={(value) =>
                            applyFilters({ player_category: value })
                        }
                    />,
                    <OptionFilterPill
                        key="player_level"
                        label={t('Level')}
                        options={levels.map((level) => ({
                            value: level.code,
                            label: levelLabel(level.code),
                        }))}
                        value={filters.player_level}
                        onChange={(value) =>
                            applyFilters({ player_level: value })
                        }
                    />,
                    <OptionFilterPill
                        key="gender"
                        label={t('Gender')}
                        options={GENDER_OPTIONS.map((option) => ({
                            value: option.value,
                            label: t(option.label),
                        }))}
                        value={filters.gender}
                        onChange={(value) => applyFilters({ gender: value })}
                    />,
                    <OptionFilterPill
                        key="blood_group"
                        label={t('Blood group')}
                        options={BLOOD_GROUP_OPTIONS.map((group) => ({
                            value: group,
                            label: group,
                        }))}
                        value={filters.blood_group}
                        onChange={(value) =>
                            applyFilters({ blood_group: value })
                        }
                    />,
                    <OptionFilterPill
                        key="rank"
                        label={t('Rank')}
                        options={ranks.map((rank) => ({
                            value: rank.code,
                            label: rank.name,
                        }))}
                        value={filters.rank}
                        onChange={(value) => applyFilters({ rank: value })}
                        searchPlaceholder={t('Search ranks…')}
                    />,
                    <OptionFilterPill
                        key="current_unit_id"
                        label={t('Posting')}
                        options={namedOptions(units)}
                        value={filters.current_unit_id}
                        onChange={(value) =>
                            applyFilters({ current_unit_id: value })
                        }
                        searchPlaceholder={t('Search postings…')}
                    />,
                    <OptionFilterPill
                        key="home_district_id"
                        label={t('Home district')}
                        options={districtOptions}
                        value={filters.home_district_id}
                        onChange={(value) =>
                            applyFilters({ home_district_id: value })
                        }
                        searchPlaceholder={t('Search districts…')}
                    />,
                    <OptionFilterPill
                        key="posting_district_id"
                        label={t('Posting district')}
                        options={districtOptions}
                        value={filters.posting_district_id}
                        onChange={(value) =>
                            applyFilters({ posting_district_id: value })
                        }
                        searchPlaceholder={t('Search districts…')}
                    />,
                    <OptionMultiSelect
                        key="playable_sport"
                        value={selectedSportIds}
                        onValueChange={(value) =>
                            applyFilters({
                                sport_id: undefined,
                                sport_ids: value,
                            })
                        }
                        options={sports.map((s) => ({
                            value: String(s.id),
                            label: s.name,
                        }))}
                        placeholder={t('Playable sport')}
                        searchPlaceholder={t('Search sports…')}
                        className="h-8 w-48 text-xs"
                    />,
                    <FilterPill
                        key="joining_year"
                        label={t('Joining year')}
                        activeLabel={
                            filters.joining_year_from || filters.joining_year_to
                                ? [
                                      filters.joining_year_from ?? '…',
                                      filters.joining_year_to ?? '…',
                                  ].join('–')
                                : undefined
                        }
                        onClear={() => {
                            setYearFrom('');
                            setYearTo('');
                            applyFilters({
                                joining_year_from: undefined,
                                joining_year_to: undefined,
                            });
                        }}
                    >
                        <div className="flex items-center gap-2 p-3">
                            <Input
                                type="number"
                                placeholder={t('From')}
                                min={1950}
                                max={new Date().getFullYear()}
                                className="h-8 w-20 text-sm"
                                value={yearFrom}
                                onChange={(e) => setYearFrom(e.target.value)}
                                onBlur={() =>
                                    applyFilters({
                                        joining_year_from:
                                            yearFrom || undefined,
                                    })
                                }
                                onKeyDown={(e) =>
                                    e.key === 'Enter' &&
                                    applyFilters({
                                        joining_year_from:
                                            yearFrom || undefined,
                                    })
                                }
                            />
                            <span className="text-xs text-muted-foreground">
                                –
                            </span>
                            <Input
                                type="number"
                                placeholder={t('To')}
                                min={1950}
                                max={new Date().getFullYear()}
                                className="h-8 w-20 text-sm"
                                value={yearTo}
                                onChange={(e) => setYearTo(e.target.value)}
                                onBlur={() =>
                                    applyFilters({
                                        joining_year_to: yearTo || undefined,
                                    })
                                }
                                onKeyDown={(e) =>
                                    e.key === 'Enter' &&
                                    applyFilters({
                                        joining_year_to: yearTo || undefined,
                                    })
                                }
                            />
                        </div>
                    </FilterPill>,
                ]}
                hasFilters={hasAnyFilter}
                onClearFilters={clearAll}
                resultCount={members.total}
                footer={
                    <ListingPagination
                        paginator={members}
                        itemLabel={t('members')}
                        rowsPerPage={perPage}
                        className="shrink-0 shadow-sm"
                    />
                }
            >
                <MembersTable
                    members={members}
                    ranks={ranks}
                    locale={locale}
                    levelLabel={levelLabel}
                    hasAnyFilter={hasAnyFilter}
                    rowSelection={rowSelection}
                    onRowSelectionChange={handleRowSelectionChange}
                    getMemberShowUrl={getMemberShowUrl}
                    canDeleteMember={canDeleteMember}
                    canRestoreMember={canRestoreMember}
                    onQuickView={setQuickViewId}
                    t={t}
                />
            </ListingLayout>

            {/* Export Dialog */}
            <Dialog open={exportOpen} onOpenChange={setExportOpen}>
                <DialogContent
                    className="max-w-lg"
                    aria-describedby={undefined}
                >
                    <DialogHeader>
                        <DialogTitle>{t('Export members')}</DialogTitle>
                    </DialogHeader>

                    <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
                        <p className="text-sm text-muted-foreground">
                            {selectedIds.length > 0
                                ? t('Exporting :n selected members.').replace(
                                      ':n',
                                      String(selectedIds.length),
                                  )
                                : hasAnyFilter
                                  ? t(
                                        'Exporting filtered results (:count total).',
                                    ).replace(':count', String(members.total))
                                  : t('Exporting all :count members.').replace(
                                        ':count',
                                        String(totalCount),
                                    )}
                        </p>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label className="text-sm font-medium">
                                    {t('Select columns to export')}
                                </Label>
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        className="text-xs text-primary hover:underline"
                                        onClick={() =>
                                            setSelectedColumns(
                                                ALL_COLUMNS.map((c) => c.key),
                                            )
                                        }
                                    >
                                        {t('Select all')}
                                    </button>
                                    <button
                                        type="button"
                                        className="text-xs text-muted-foreground hover:underline"
                                        onClick={() => setSelectedColumns([])}
                                    >
                                        {t('Clear')}
                                    </button>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2 rounded-md border p-3">
                                {ALL_COLUMNS.map((col) => (
                                    <label
                                        key={col.key}
                                        className="flex cursor-pointer items-center gap-2 text-sm"
                                    >
                                        <Checkbox
                                            checked={selectedColumns.includes(
                                                col.key,
                                            )}
                                            onCheckedChange={(checked) => {
                                                setSelectedColumns((prev) =>
                                                    checked
                                                        ? [...prev, col.key]
                                                        : prev.filter(
                                                              (k) =>
                                                                  k !== col.key,
                                                          ),
                                                );
                                            }}
                                        />
                                        {t(col.label)}
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setExportOpen(false)}
                        >
                            {t('Cancel')}
                        </Button>
                        <Button
                            variant="outline"
                            disabled={selectedColumns.length === 0}
                            onClick={() => {
                                window.open(
                                    buildReportUrl(printMembersUrl.url()),
                                    '_blank',
                                );
                                setExportOpen(false);
                            }}
                        >
                            <Printer className="mr-1.5 h-4 w-4" />
                            {t('Print')}
                        </Button>
                        <Button
                            disabled={selectedColumns.length === 0}
                            onClick={() => {
                                window.location.href = buildReportUrl(
                                    exportMembersUrl.url(),
                                );
                                setExportOpen(false);
                            }}
                        >
                            <Download className="mr-1.5 h-4 w-4" />
                            {t('Download Excel')}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <MemberQuickView
                memberId={quickViewId}
                open={quickViewId !== null}
                onClose={() => setQuickViewId(null)}
            />

            {organizationId !== null && (
                <MemberImportDialog
                    open={importOpen}
                    onOpenChange={setImportOpen}
                    organizationId={organizationId}
                />
            )}
        </>
    );
}

MembersIndex.layout = {
    breadcrumbs: [{ title: 'Members', href: MemberController.index.url() }],
};
