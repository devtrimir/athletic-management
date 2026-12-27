<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Concerns\HasReportFilters;
use App\Models\District;
use App\Models\Event;
use App\Models\Rank;
use App\Models\Sport;
use App\Models\SportSession;
use App\Models\Tournament;
use App\Models\TournamentTier;
use App\Models\Unit;
use App\Services\Reports\MedalsReportOutput;
use App\Support\Reports\FilterSummary;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ReportsMedalsController extends Controller
{
    use HasReportFilters;

    public function __construct(
        private readonly MedalsReportOutput $output,
    ) {}

    public function __invoke(Request $request): Response
    {
        return $this->render($request, 'tally');
    }

    public function detail(Request $request): Response
    {
        return $this->render($request, 'detail');
    }

    public function print(Request $request): Response
    {
        abort_unless($request->user()->can('reports.view'), 403);
        $request->validate($this->reportFilterRules() + [
            'tab' => ['nullable', 'string', 'in:tally,detail'],
            'group_by' => ['nullable', 'string', 'in:tier,team'],
            'page_mode' => ['nullable', 'string', 'in:portrait,landscape'],
        ]);

        $orgId = (int) $request->user()->organization_id;
        $filters = $this->resolvedFilters($request);
        $tables = [];
        $chosenColumns = [];

        foreach (array_keys(MedalsReportOutput::SECTIONS) as $section) {
            $table = $this->output->table($section, $orgId, $filters);
            $tables[$section] = $table->forPage();
            $chosenColumns = [...$chosenColumns, ...array_column($this->output->chosenColumns($table, $request->input('columns') ?? []), 'key')];
        }

        return Inertia::render('reports/medals/print', [
            'tab' => $request->query('tab') === 'detail' ? 'detail' : 'tally',
            'groupBy' => $filters['group_by'],
            'pageMode' => $request->query('page_mode') === 'portrait' ? 'portrait' : 'landscape',
            'printSections' => (string) $request->query('print_sections', ''),
            'tables' => $tables,
            'chosenColumns' => $chosenColumns,
            'filterLines' => $this->output->filterLines($orgId, $filters),
            'printedAt' => FilterSummary::printedAt(),
        ]);
    }

    private function render(Request $request, string $initialTab): Response
    {
        abort_unless($request->user()->can('reports.view'), 403);
        abort_if(! in_array($initialTab, ['tally', 'detail'], true), 400, __('Invalid medal tab.'));

        $orgId = (int) $request->user()->organization_id;

        $sports = Sport::select(['id', 'name', 'name_en'])
            ->orderBy('name')
            ->get();

        $tiers = TournamentTier::select(['id', 'code', 'label_hi', 'label_en'])
            ->orderByDesc('weight')
            ->get();

        $units = Unit::select(['id', 'name'])
            ->where('organization_id', $orgId)
            ->orderBy('name')
            ->get();

        $sessions = SportSession::query()
            ->where('organization_id', $orgId)
            ->orderByDesc('start_year')
            ->get(['id', 'name', 'is_current']);

        $districts = District::query()
            ->orderBy('name')
            ->get(['id', 'name']);

        $ranks = Rank::active()
            ->ordered()
            ->get(['code', 'name', 'short_name']);

        $eventOptions = DB::table('events as e')
            ->join('tournaments as t', 't.id', '=', 'e.tournament_id')
            ->where('t.organization_id', $orgId)
            ->whereNull('t.deleted_at');

        return Inertia::render('reports/medals', [
            'initialTab' => $initialTab,
            'columns' => $this->output->pageColumns(),
            'linkedTournament' => $this->linkedTournament($request, $orgId),
            'linkedEvent' => $this->linkedEvent($request, $orgId),
            'defaultYearFrom' => null,
            'defaultYearTo' => null,
            'defaultSessionId' => null,
            'sessions' => $sessions,
            'sports' => $sports,
            'tiers' => $tiers,
            'units' => $units,
            'districts' => $districts,
            'ranks' => $ranks,
            'venues' => (clone $eventOptions)
                ->distinct()
                ->whereNotNull('t.venue')
                ->where('t.venue', '<>', '')
                ->orderBy('t.venue')
                ->pluck('t.venue')
                ->values(),
            'disciplines' => (clone $eventOptions)
                ->distinct()
                ->whereNotNull('e.discipline')
                ->where('e.discipline', '<>', '')
                ->orderBy('e.discipline')
                ->pluck('e.discipline')
                ->values(),
            'weightCategories' => (clone $eventOptions)
                ->distinct()
                ->whereNotNull('e.weight_category')
                ->where('e.weight_category', '<>', '')
                ->orderBy('e.weight_category')
                ->pluck('e.weight_category')
                ->values(),
        ]);
    }

    /** The address holds only the id of the chosen tournament, but the page shows its name. */
    private function linkedTournament(Request $request, int $orgId): ?Tournament
    {
        return Tournament::query()
            ->where('organization_id', $orgId)
            ->find((int) $request->input('tournament_ids.0'), ['id', 'name', 'date_from']);
    }

    private function linkedEvent(Request $request, int $orgId): ?Event
    {
        return Event::query()
            ->whereRelation('tournament', 'organization_id', $orgId)
            ->find((int) $request->input('event_ids.0'), ['id', 'name']);
    }
}
