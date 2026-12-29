<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\District;
use App\Models\Member;
use App\Models\Rank;
use App\Models\ServiceStatus;
use App\Models\Sport;
use App\Models\SportSession;
use App\Models\TournamentTier;
use App\Models\Unit;
use App\Services\Performance\MemberPerformanceService;
use App\Services\Performance\PlayerPointsService;
use App\Services\Reports\AchievementHistoryReport;
use App\Services\Reports\AgeServiceReport;
use App\Services\Reports\ExternalAttendanceReport;
use App\Services\Reports\ExternalPerformanceReport;
use App\Services\Reports\JoiningExitReport;
use App\Services\Reports\MedalsByMemberReport;
use App\Services\Reports\MedalTallyReport;
use App\Services\Reports\MeritRecordsReport;
use App\Services\Reports\MissingDetailsReport;
use App\Services\Reports\ParticipationReport;
use App\Services\Reports\PlayerPerformanceReport;
use App\Services\Reports\PromotionsRewardsReport;
use App\Services\Reports\Report;
use App\Services\Reports\ServiceStatusReport;
use App\Services\Reports\SportsCalendarReport;
use App\Services\Reports\StrengthAthletesReport;
use App\Services\Reports\StrengthReport;
use App\Services\Reports\TeamMovementsReport;
use App\Services\Reports\TeamPlayersReport;
use App\Services\Reports\TeamStaffingReport;
use App\Support\Reports\FilterSummary;
use App\Support\Reports\PlayerStatus;
use App\Support\Reports\Posting;
use App\Support\Reports\ReportSheet;
use App\Support\Reports\ReportTable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ReportController extends Controller
{
    /** @var array<string, array{name_hi: string, name_en: string, class: class-string<Report>}> */
    private const REPORTS = [
        // Has its own page and address: `ReportsMedalsController`. It is here so the list is complete.
        'medals' => ['name_hi' => 'पदक तालिका',           'name_en' => 'Medal Tally', 'class' => MedalTallyReport::class],
        'medals-by-member' => ['name_hi' => 'सदस्य द्वारा पदक',     'name_en' => 'Medals by Member', 'class' => MedalsByMemberReport::class],
        'strength' => ['name_hi' => 'संख्यात्मक रिपोर्ट',       'name_en' => 'Strength Report', 'class' => StrengthReport::class],
        'missing-details' => ['name_hi' => 'अपूर्ण विवरण',           'name_en' => 'Missing Details', 'class' => MissingDetailsReport::class],
        'team-roster' => ['name_hi' => 'दल सूची',              'name_en' => 'Team Roster', 'class' => TeamPlayersReport::class],
        'team-staffing' => ['name_hi' => 'दल स्टाफ विवरण', 'name_en' => 'Team Staffing', 'class' => TeamStaffingReport::class],
        'team-movements' => ['name_hi' => 'दल परिवर्तन', 'name_en' => 'Team Movements', 'class' => TeamMovementsReport::class],
        'joining-exit-log' => ['name_hi' => 'भर्ती एवं सेवा समाप्ति लॉग', 'name_en' => 'Joining and Exit Log', 'class' => JoiningExitReport::class],
        'service-status' => ['name_hi' => 'स्थिति रिपोर्ट', 'name_en' => 'Status Report', 'class' => ServiceStatusReport::class],
        'age-service' => ['name_hi' => 'आयु एवं सेवा', 'name_en' => 'Age and Service', 'class' => AgeServiceReport::class],
        'player-performance-ranking' => ['name_hi' => 'खिलाड़ी प्रदर्शन रैंकिंग', 'name_en' => 'Player Performance Ranking', 'class' => PlayerPerformanceReport::class],
        'achievement-history' => ['name_hi' => 'उपलब्धि इतिहास',       'name_en' => 'Achievement History', 'class' => AchievementHistoryReport::class],
        'merit-records' => ['name_hi' => 'मेरिट रिकॉर्ड', 'name_en' => 'Merit Records', 'class' => MeritRecordsReport::class],
        'participation' => ['name_hi' => 'प्रतिभागिता रिपोर्ट', 'name_en' => 'Participation Report', 'class' => ParticipationReport::class],
        'promotions-rewards' => ['name_hi' => 'पदोन्नति एवं पुरस्कार', 'name_en' => 'Promotions and Rewards', 'class' => PromotionsRewardsReport::class],
        'external-attendance' => ['name_hi' => 'बाहरी प्रशिक्षण उपस्थिति सारांश', 'name_en' => 'External Attendance Summary', 'class' => ExternalAttendanceReport::class],
        'external-performance' => ['name_hi' => 'बाहरी प्रशिक्षण प्रदर्शन रुझान', 'name_en' => 'External Performance Trend', 'class' => ExternalPerformanceReport::class],
        'sports-calendar' => ['name_hi' => 'खेल कैलेंडर स्थिति', 'name_en' => 'Sports Calendar Status', 'class' => SportsCalendarReport::class],
    ];

    /** Reports that open from a number of another report, so they are not in the menu. */
    private const SUBREPORTS = [
        'strength-athletes' => ['name_hi' => 'खिलाड़ी', 'name_en' => 'Athletes', 'class' => StrengthAthletesReport::class],
    ];

    private const ALL_REPORTS = self::REPORTS + self::SUBREPORTS;

    /** The numbers and the names behind them have the same filters. */
    private const STRENGTH_REPORTS = ['strength', 'strength-athletes'];

    /**
     * The lists with a row per athlete or event, which are thousands of rows and
     * too much for one page. The others have a row per group, and their charts need all of them.
     */
    private const PAGED_REPORTS = [
        'strength-athletes', 'medals-by-member', 'missing-details', 'team-roster', 'team-movements', 'joining-exit-log', 'service-status', 'age-service',
        'achievement-history', 'merit-records', 'participation', 'promotions-rewards',
    ];

    public function __construct(
        private readonly MemberPerformanceService $memberPerformance,
        private readonly PlayerPointsService $playerPoints,
    ) {}

    public function index(Request $request): Response
    {
        abort_unless($request->user()->can('reports.view'), 403);

        return Inertia::render('reports/index');
    }

    public function show(Request $request, string $key): Response
    {
        abort_unless($request->user()->can('reports.view'), 403);
        abort_unless(array_key_exists($key, self::ALL_REPORTS), 404);

        $orgId = (int) $request->user()->organization_id;
        $filters = $this->buildFilters($request, $key);

        if ($key === 'player-performance-ranking') {
            return Inertia::render('reports/player-performance-ranking', [
                'report' => $this->reportMeta($key),
                'table' => $this->reportTable($key, $orgId, $filters)->forPage($this->perPage($request, 50)),
                'filters' => $filters,
                'selected_members' => $this->selectedMembers($orgId, $filters),
                ...$this->filterOptions($orgId),
            ]);
        }

        return Inertia::render('reports/show', [
            'report' => [...$this->reportMeta($key), 'name' => $this->reportTitle($key, $orgId, $filters)],
            'table' => $this->reportTable($key, $orgId, $filters)->forPage(in_array($key, self::PAGED_REPORTS, true) ? $this->perPage($request) : null),
            'filters' => $filters,
            'postings' => in_array($key, [...self::STRENGTH_REPORTS, 'team-roster', 'team-staffing', 'team-movements', 'joining-exit-log', 'service-status', 'age-service', 'medals-by-member', 'achievement-history', 'participation', 'promotions-rewards', 'external-attendance', 'external-performance'], true) ? Posting::options($orgId) : [],
            'teams' => in_array($key, ['team-roster', 'team-movements', 'medals-by-member', 'achievement-history', 'merit-records', 'participation'], true) ? TeamPlayersReport::teamOptions($orgId) : [],
            'tournaments' => in_array($key, ['achievement-history', 'merit-records', 'participation'], true) ? AchievementHistoryReport::tournamentOptions($orgId) : [],
            'statuses' => match (true) {
                $key === 'team-staffing' => TeamStaffingReport::STATUSES,
                $key === 'team-movements' => TeamMovementsReport::STATUSES,
                $key === 'merit-records' => MeritRecordsReport::STATUSES,
                $key === 'participation' => ParticipationReport::STATUSES,
                $key === 'promotions-rewards' => PromotionsRewardsReport::STATUSES,
                $key === 'joining-exit-log' && $filters['group_by'] === JoiningExitReport::LEFT => ServiceStatus::leftCodes(),
                $key === 'service-status' => ServiceStatusReport::statuses($filters['group_by']),
                $key === 'sports-calendar' && $filters['group_by'] === SportsCalendarReport::BY_COMPETITION => SportsCalendarReport::STATUSES,
                default => [],
            },
            'playerStatuses' => $this->hasPlayerStatus($key, $filters) ? PlayerStatus::STATUSES : [],
            'levels' => in_array($key, self::STRENGTH_REPORTS, true) ? StrengthReport::LEVELS : [],
            'externalCoaches' => in_array($key, ['external-attendance', 'external-performance'], true) ? ExternalAttendanceReport::coachOptions($orgId) : [],
            'trainingVenues' => $key === 'external-attendance' ? ExternalAttendanceReport::venueOptions($orgId) : [],
            'years' => $key === 'sports-calendar' ? SportsCalendarReport::yearOptions($orgId) : [],
            'ageGroups' => $key === 'age-service' ? AgeServiceReport::ageGroupOptions() : [],
            'details' => $key === 'missing-details' ? app(MissingDetailsReport::class)->options($orgId, $filters['group_by']) : [],
            ...$this->filterOptions($orgId),
        ]);
    }

    /** The print shows the columns that are chosen on the page, and offers the others. */
    public function print(Request $request, string $key): Response
    {
        abort_unless($request->user()->can('reports.view'), 403);
        abort_unless(array_key_exists($key, self::ALL_REPORTS), 404);

        $orgId = (int) $request->user()->organization_id;
        $filters = $this->buildFilters($request, $key);
        $table = $this->reportTable($key, $orgId, $filters);

        return Inertia::render('reports/print', [
            'title' => $this->reportTitle($key, $orgId, $filters),
            'table' => $table->forPage(),
            'chosenColumns' => array_column($table->chosenColumns($this->chosenColumnKeys($request)), 'key'),
            'filterLines' => FilterSummary::lines($orgId, $filters),
            'printedAt' => FilterSummary::printedAt(),
        ]);
    }

    public function export(Request $request, string $key): BinaryFileResponse
    {
        abort_unless($request->user()->can('reports.view'), 403);
        abort_unless(array_key_exists($key, self::ALL_REPORTS), 404);

        $request->validate(['format' => ['required', 'string', 'in:xlsx']]);

        $orgId = (int) $request->user()->organization_id;
        $filters = $this->buildFilters($request, $key);
        $table = $this->reportTable($key, $orgId, $filters);
        $filename = Str::slug(self::ALL_REPORTS[$key]['name_en']).'-'.now()->format('Y-m-d').'.xlsx';

        // ponytail: built in the request, about 170 MB for 20,000 rows; queue it like the medals report if reports outgrow that.
        return Excel::download(ReportSheet::make(
            $table,
            $table->chosenColumns($this->chosenColumnKeys($request)),
            $this->reportTitle($key, $orgId, $filters),
            [...FilterSummary::lines($orgId, $filters), __('Printed').': '.FilterSummary::printedAt()],
        ), $filename);
    }

    public function memberPerformanceDetail(Request $request, string $key, Member $member): JsonResponse
    {
        abort_unless($request->user()->can('reports.view'), 403);
        abort_unless($key === 'player-performance-ranking', 404);
        abort_unless((int) $request->user()->organization_id === (int) $member->organization_id, 404);

        $orgId = (int) $request->user()->organization_id;
        $filters = $this->buildFilters($request, $key);

        return response()->json([
            'member' => [
                'id' => $member->id,
                'full_name' => $member->full_name,
                'member_code' => $member->member_code,
                'pno' => $member->pno,
                'rank' => $member->rank,
            ],
            'performance' => $this->memberPerformance->run($orgId, (int) $member->id, $filters),
        ]);
    }

    public function playerPerformanceDrilldown(Request $request, string $key): JsonResponse
    {
        abort_unless($request->user()->can('reports.view'), 403);
        abort_unless($key === 'player-performance-ranking', 404);

        $orgId = (int) $request->user()->organization_id;
        $filters = $this->buildFilters($request, $key);
        $validated = $request->validate([
            // The group and subgroup that were opened; an empty id means "without one".
            'scope' => ['nullable', 'array:session,sport,tier,district,unit,member'],
            'scope.*' => ['nullable', 'integer'],
            'metric' => ['required', 'string', 'in:all,participations,achievements,awards,points,GOLD,SILVER,BRONZE,MERIT'],
            'member_id' => ['nullable', 'integer'],
        ]);

        $scope = array_map(
            fn (mixed $id): ?int => $id === null ? null : (int) $id,
            $validated['scope'] ?? [],
        );
        $rows = $this->playerPoints->resultsBehind(
            $orgId,
            [...$filters, 'member_id' => $validated['member_id'] ?? null],
            $scope,
            $validated['metric'],
        );

        return response()->json([
            'rows' => $rows->all(),
            'summary' => [
                'count' => $rows->count(),
            ],
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function buildFilters(Request $request, string $key): array
    {
        $base = $request->validate([
            'session_id' => ['nullable', 'integer'],
            'sport_id' => ['nullable', 'integer'],
            'unit_id' => ['nullable', 'integer'],
            'tier_id' => ['nullable', 'integer'],
            'team_id' => ['nullable', 'integer'],
            'tournament_id' => ['nullable', 'integer'],
            'session_ids' => ['nullable', 'array'],
            'session_ids.*' => ['integer', Rule::exists('sport_sessions', 'id')->where('organization_id', (int) $request->user()->organization_id)],
            'sport_ids' => ['nullable', 'array'],
            'sport_ids.*' => ['integer', Rule::exists('sports', 'id')->where('organization_id', (int) $request->user()->organization_id)],
            'tier_ids' => ['nullable', 'array'],
            'tier_ids.*' => ['integer', Rule::exists('tournament_tiers', 'id')],
            'unit_ids' => ['nullable', 'array'],
            'unit_ids.*' => ['integer', Rule::exists('units', 'id')->where('organization_id', (int) $request->user()->organization_id)],
            'district_ids' => ['nullable', 'array'],
            'district_ids.*' => ['integer', Rule::exists('districts', 'id')],
            'member_ids' => ['nullable', 'array'],
            'member_ids.*' => ['integer', Rule::exists('members', 'id')->where('organization_id', (int) $request->user()->organization_id)],
            // Finds a name or a PNO.
            'member_name' => ['nullable', 'string', 'max:100'],
            'player_status' => PlayerStatus::rule(),
        ]);

        $filters = [
            'session_id' => isset($base['session_id']) ? (int) $base['session_id'] : null,
            'sport_id' => isset($base['sport_id']) ? (int) $base['sport_id'] : null,
            'unit_id' => isset($base['unit_id']) ? (int) $base['unit_id'] : null,
            'tier_id' => isset($base['tier_id']) ? (int) $base['tier_id'] : null,
            'team_id' => isset($base['team_id']) ? (int) $base['team_id'] : null,
            'tournament_id' => isset($base['tournament_id']) ? (int) $base['tournament_id'] : null,
            'session_ids' => array_map('intval', $base['session_ids'] ?? []),
            'sport_ids' => array_map('intval', $base['sport_ids'] ?? []),
            'tier_ids' => array_map('intval', $base['tier_ids'] ?? []),
            'unit_ids' => array_map('intval', $base['unit_ids'] ?? []),
            'district_ids' => array_map('intval', $base['district_ids'] ?? []),
            'member_ids' => array_map('intval', $base['member_ids'] ?? []),
            'member_name' => $base['member_name'] ?? null,
            'player_status' => $base['player_status'] ?? null,
        ];

        if ($key === 'medals-by-member') {
            $extra = $request->validate(['limit' => ['nullable', 'integer', 'min:1', 'max:500']]);
            $filters['limit'] = isset($extra['limit']) ? (int) $extra['limit'] : null;
        }

        if ($key === 'team-roster') {
            $filters['posting'] = $request->validate([
                'posting' => ['nullable', 'string', Posting::RULE],
            ])['posting'] ?? null;
        }

        $filters = [...$filters, ...$request->validate(match ($key) {
            'strength' => StrengthReport::filterRules(),
            'strength-athletes' => StrengthAthletesReport::filterRules(),
            'team-staffing' => TeamStaffingReport::filterRules(),
            'team-movements' => TeamMovementsReport::filterRules(),
            'service-status' => ServiceStatusReport::filterRules(),
            'age-service' => AgeServiceReport::filterRules(),
            'medals-by-member' => MedalsByMemberReport::filterRules(),
            'achievement-history' => AchievementHistoryReport::filterRules(),
            'merit-records' => MeritRecordsReport::filterRules(),
            'participation' => ParticipationReport::filterRules(),
            'promotions-rewards' => PromotionsRewardsReport::filterRules(),
            'external-attendance' => ExternalAttendanceReport::filterRules(),
            'external-performance' => ExternalPerformanceReport::filterRules(),
            'sports-calendar' => SportsCalendarReport::filterRules(),
            'player-performance-ranking' => PlayerPerformanceReport::filterRules(),
            default => [],
        })];

        if ($key === 'missing-details') {
            $groupBy = $request->validate([
                'group_by' => ['nullable', 'string', Rule::in(MissingDetailsReport::groups())],
            ])['group_by'] ?? 'athletes';
            $filters['group_by'] = $groupBy;
            // Of the coaches and teams, only the active ones are checked.
            $filters['player_status'] = $groupBy === 'athletes' ? $filters['player_status'] : null;
            $filters['detail'] = $request->validate([
                'detail' => ['nullable', 'string', Rule::in(array_keys(MissingDetailsReport::details($groupBy)))],
            ])['detail'] ?? null;
        }

        if ($key === 'joining-exit-log') {
            $extra = $request->validate([
                'group_by' => ['nullable', 'string', Rule::in([JoiningExitReport::JOINED, JoiningExitReport::LEFT])],
                'status' => ['nullable', 'string', Rule::in(ServiceStatus::leftCodes())],
                'posting' => ['nullable', 'string', Posting::RULE],
                'from_date' => ['nullable', 'date'],
                'to_date' => ['nullable', 'date'],
                'pno' => ['nullable', 'string', 'max:20'],
            ]);
            $filters['group_by'] = $extra['group_by'] ?? JoiningExitReport::JOINED;
            // Only those who left can be filtered by the way they left.
            $filters['status'] = $filters['group_by'] === JoiningExitReport::LEFT ? $extra['status'] ?? null : null;
            $filters['posting'] = $extra['posting'] ?? null;
            $filters['from_date'] = $extra['from_date'] ?? null;
            $filters['to_date'] = $extra['to_date'] ?? null;
            $filters['pno'] = $extra['pno'] ?? null;
        }

        if (in_array($key, self::STRENGTH_REPORTS, true)) {
            $filters['group_by'] ??= 'posting';
        }

        if ($key === 'strength-athletes') {
            $filters['count'] ??= StrengthReport::TOTAL;
        }

        if ($key === 'service-status') {
            $filters = ServiceStatusReport::withDefaults($filters);
        }

        if ($key === 'achievement-history') {
            $filters['group_by'] ??= AchievementHistoryReport::BY_DATE;
        }

        if ($key === 'participation') {
            $filters['group_by'] ??= ParticipationReport::BY_DATE;
        }

        if ($key === 'promotions-rewards') {
            $filters['group_by'] ??= PromotionsRewardsReport::BY_MEDAL;
        }

        if ($key === 'external-attendance') {
            $filters['group_by'] ??= ExternalAttendanceReport::BY_ATHLETE;
        }

        if ($key === 'sports-calendar') {
            $filters['group_by'] ??= SportsCalendarReport::BY_COMPETITION;
            // The numbers of a year are about both statuses.
            $filters['status'] = $filters['group_by'] === SportsCalendarReport::BY_COMPETITION ? $filters['status'] ?? null : null;
        }

        if ($key === 'player-performance-ranking') {
            $filters['group_by'] ??= 'overall';
            $filters['subgroup_by'] ??= 'none';
            $filters['ranking_scope'] ??= 'within_group';
        }

        return $filters;
    }

    /**
     * Whether the report can be limited to the active or the inactive athletes.
     *
     * @param  array<string, mixed>  $filters
     */
    private function hasPlayerStatus(string $key, array $filters): bool
    {
        return in_array($key, [...self::STRENGTH_REPORTS, 'team-roster', 'age-service'], true)
            || ($key === 'missing-details' && $filters['group_by'] === 'athletes');
    }

    /** @param  array<string, mixed>  $filters */
    private function reportTable(string $key, int $orgId, array $filters): ReportTable
    {
        return ReportTable::build(app(self::ALL_REPORTS[$key]['class']), $orgId, $filters);
    }

    /** @return list<string> */
    private function chosenColumnKeys(Request $request): array
    {
        return $request->validate([
            'columns' => ['nullable', 'array'],
            'columns.*' => ['string'],
        ])['columns'] ?? [];
    }

    /** @return array{key: string, name: string, name_hi: string, name_en: string} */
    private function reportMeta(string $key): array
    {
        return [
            'key' => $key,
            'name' => self::ALL_REPORTS[$key][app()->getLocale() === 'hi' ? 'name_hi' : 'name_en'],
            'name_hi' => self::ALL_REPORTS[$key]['name_hi'],
            'name_en' => self::ALL_REPORTS[$key]['name_en'],
        ];
    }

    /**
     * The heading of the page, the print and the Excel file. A list of names says which number it belongs to.
     *
     * @param  array<string, mixed>  $filters
     */
    private function reportTitle(string $key, int $orgId, array $filters): string
    {
        $name = $this->reportMeta($key)['name'];

        if ($key !== 'strength-athletes') {
            return $name;
        }

        return $name.': '.app(StrengthReport::class)->countName($orgId, $filters['group_by'], $filters['group'] ?? null, $filters['count']);
    }

    /**
     * @return array{sessions: Collection, sports: Collection, tiers: Collection, units: Collection, districts: Collection}
     */
    private function filterOptions(int $orgId): array
    {
        return [
            'sessions' => SportSession::select(['id', 'name'])
                ->where('organization_id', $orgId)
                ->orderByDesc('start_year')
                ->orderByDesc('id')
                ->get(),
            'sports' => Sport::select(['id', 'name', 'name_en'])
                ->orderBy('name')
                ->get(),
            'tiers' => TournamentTier::select(['id', 'code', 'label_hi', 'label_en'])
                ->orderByDesc('weight')
                ->get(),
            'units' => Unit::select(['id', 'name'])
                ->where('organization_id', $orgId)
                ->orderBy('name')
                ->get(),
            'districts' => District::select(['id', 'name'])
                ->orderBy('name')
                ->get(),
            'ranks' => Rank::active()->ordered()->get([
                'code', 'name', 'short_name', 'rank_order',
            ]),
        ];
    }

    /**
     * @param  array<string, mixed>  $filters
     * @return Collection<int, array<string, mixed>>
     */
    private function selectedMembers(int $orgId, array $filters): Collection
    {
        $memberIds = $filters['member_ids'] ?? [];

        if (! is_array($memberIds) || $memberIds === []) {
            return collect();
        }

        return Member::query()
            ->where('organization_id', $orgId)
            ->whereIn('id', $memberIds)
            ->get(['id', 'member_code', 'pno', 'full_name', 'full_name', 'player_category', 'player_level', 'current_status']);
    }
}
