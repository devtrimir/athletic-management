<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\Incharges\StoreInchargeRequest;
use App\Http\Requests\Incharges\UpdateInchargeRequest;
use App\Models\District;
use App\Models\Incharge;
use App\Models\Rank;
use App\Models\Sport;
use App\Models\SportSession;
use App\Models\TeamInchargeAssignment;
use App\Models\Unit;
use App\Support\Incharges\InchargeProfileData;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\QueryBuilder\AllowedFilter;
use Spatie\QueryBuilder\QueryBuilder;

class InchargeController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Incharge::class);

        $filters = $request->query('filter', []);
        $filters = is_array($filters) ? $filters : [];
        $teamFilters = array_filter(Arr::only($filters, ['sport_id', 'session_id']), is_numeric(...));

        // Sport and session must match on the same team, so they share one whereHas.
        $query = Incharge::query()->when(
            $teamFilters !== [],
            fn ($query) => $query->whereHas('currentAssignments.team', fn ($team) => $team->where($teamFilters)),
        );

        $incharges = QueryBuilder::for($query)
            ->allowedFilters([
                AllowedFilter::exact('is_active'),
                AllowedFilter::exact('rank'),
                AllowedFilter::callback('sport_id', fn ($query, $value): null => null),
                AllowedFilter::callback('session_id', fn ($query, $value): null => null),
                AllowedFilter::callback('assignment', fn ($query, mixed $value): mixed => match ($value) {
                    'assigned' => $query->whereHas('currentAssignments'),
                    'unassigned' => $query->whereDoesntHave('currentAssignments'),
                    default => $query,
                }),
                AllowedFilter::callback('q', function ($query, string $value): void {
                    $term = '%'.mb_strtolower($value).'%';
                    $query->where(function ($builder) use ($term): void {
                        $builder->whereRaw('LOWER(full_name) LIKE ?', [$term])
                            ->orWhereRaw('LOWER(pno) LIKE ?', [$term])
                            ->orWhereRaw('LOWER(COALESCE(rank, \'\')) LIKE ?', [$term]);
                    });
                }),
            ])
            ->allowedSorts(['full_name', 'pno', 'created_at'])
            ->defaultSort('full_name')
            ->with([
                'homeDistrict:id,name',
                'unit:id,name',
                'district:id,name',
                'currentAssignments.team:id,name,sport_id,session_id,location_type,district_id,unit_id',
                'currentAssignments.team.sport:id,name',
                'currentAssignments.team.session:id,name',
                'currentAssignments.team.district:id,name',
                'currentAssignments.team.unit:id,name',
            ])
            ->paginate($this->perPage($request))
            ->withQueryString();

        $incharges->getCollection()->transform(function (Incharge $incharge): Incharge {
            $currentTeamAssignments = $incharge->currentAssignments
                ->map(function (TeamInchargeAssignment $assignment): array {
                    $team = $assignment->team;

                    return [
                        'team' => $team
                            ? [
                                'id' => $team->id,
                                'name' => $team->name,
                                'location_type' => $team->location_type,
                                'location_label' => $team->location_label,
                                'sport' => $team->sport?->only(['id', 'name']),
                                'session' => $team->session?->only(['id', 'name']),
                            ]
                            : null,
                        'assigned_at' => $assignment->assigned_at
                            ? $assignment->assigned_at->format('Y-m-d')
                            : null,
                    ];
                })
                ->values()
                ->all();

            $incharge->setAttribute('current_team_assignments', $currentTeamAssignments);

            return $incharge->append('resolved_home_district');
        });

        return Inertia::render('incharges/index', [
            'incharges' => $incharges,
            'perPage' => $incharges->perPage(),
            'filters' => $filters,
            'ranks' => Rank::active()->ordered()->get(['code', 'name', 'short_name']),
            'usedRanks' => Incharge::query()->where('rank', '!=', '')->distinct()->orderBy('rank')->pluck('rank'),
            'sports' => Sport::orderBy('name')->get(['id', 'name']),
            'sessions' => SportSession::where('organization_id', $request->user()->organization_id)
                ->orderByDesc('start_year')
                ->get(['id', 'name']),
        ]);
    }

    public function create(): Response
    {
        Gate::authorize('create', Incharge::class);

        return Inertia::render('incharges/create', $this->formOptions());
    }

    public function store(StoreInchargeRequest $request): RedirectResponse
    {
        Gate::authorize('create', Incharge::class);

        $incharge = Incharge::create([
            ...$request->validated(),
            'organization_id' => (int) $request->user()->organization_id,
            'is_active' => $request->boolean('is_active', true),
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Incharge created.')]);

        return to_route('incharges.show', $incharge);
    }

    public function show(Incharge $incharge, InchargeProfileData $profileData): Response
    {
        Gate::authorize('view', $incharge);

        return Inertia::render('incharges/show', $profileData->overview($incharge));
    }

    public function preview(Incharge $incharge, InchargeProfileData $profileData): Response
    {
        Gate::authorize('view', $incharge);

        return Inertia::render('incharges/print', $profileData->print($incharge));
    }

    public function edit(Incharge $incharge, InchargeProfileData $profileData): Response
    {
        Gate::authorize('update', $incharge);

        return Inertia::render('incharges/edit', [
            'incharge' => $profileData->details($incharge),
            ...$this->formOptions(),
        ]);
    }

    public function update(UpdateInchargeRequest $request, Incharge $incharge): RedirectResponse
    {
        Gate::authorize('update', $incharge);

        $incharge->update([
            ...$request->validated(),
            'is_active' => $request->boolean('is_active'),
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Incharge updated.')]);

        return to_route('incharges.show', $incharge);
    }

    public function destroy(Incharge $incharge): RedirectResponse
    {
        Gate::authorize('delete', $incharge);

        $incharge->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Incharge deleted.')]);

        return to_route('incharges.index');
    }

    /** @return array<string, mixed> */
    private function formOptions(): array
    {
        return [
            'ranks' => Rank::active()->ordered()->get(['code', 'name', 'short_name']),
            'districts' => District::orderBy('name')->get(['id', 'name']),
            'units' => Unit::orderBy('name')->get(['id', 'name']),
        ];
    }
}
