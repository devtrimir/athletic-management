<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\Coaches\StoreCoachSportRequest;
use App\Models\Coach;
use App\Models\CoachAssignment;
use App\Models\CoachSport;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class CoachSportController extends Controller
{
    public function store(StoreCoachSportRequest $request, Coach $coach): RedirectResponse
    {
        Gate::authorize('updateSports', $coach);

        $this->save(new CoachSport(['coach_id' => $coach->id]), $request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Sport specialization added.')]);

        return to_route('coaches.sports', $coach);
    }

    public function update(StoreCoachSportRequest $request, Coach $coach, CoachSport $coachSport): RedirectResponse
    {
        Gate::authorize('updateSports', $coach);

        abort_if($coachSport->coach_id !== $coach->id, 404);

        $data = $request->validated();

        if ((int) $data['sport_id'] !== $coachSport->sport_id) {
            $this->ensureNotUsedByActiveTeam(
                $coachSport,
                'sport_id',
                "Cannot change :sport because the coach is currently assigned to active team ':team'.",
            );
        }

        $this->save($coachSport, $data);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Sport specialization updated.')]);

        return to_route('coaches.sports', $coach);
    }

    public function destroy(Coach $coach, CoachSport $coachSport): RedirectResponse
    {
        Gate::authorize('updateSports', $coach);

        abort_if($coachSport->coach_id !== $coach->id, 404);

        $this->ensureNotUsedByActiveTeam(
            $coachSport,
            'sport',
            "Cannot remove :sport because the coach is currently assigned to active team ':team'.",
        );

        $coachSport->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Sport specialization removed.')]);

        return to_route('coaches.sports', $coach);
    }

    /** @param array<string, mixed> $data */
    private function save(CoachSport $coachSport, array $data): void
    {
        $isPrimary = (bool) ($data['is_primary'] ?? false);

        DB::transaction(function () use ($coachSport, $data, $isPrimary): void {
            // A coach has at most one primary sport.
            if ($isPrimary) {
                CoachSport::query()
                    ->where('coach_id', $coachSport->coach_id)
                    ->whereKeyNot($coachSport->getKey())
                    ->update(['is_primary' => false]);
            }

            $coachSport->fill([
                'sport_id' => (int) $data['sport_id'],
                'is_primary' => $isPrimary,
                'level_master_id' => $data['level_master_id'] ?? null,
                'level' => $data['level'] ?? null,
                'sport_event' => $data['sport_event'] ?? null,
                'effective_from' => $data['effective_from'] ?? null,
                'effective_to' => $data['effective_to'] ?? null,
                'notes' => $data['notes'] ?? null,
            ])->save();
        });
    }

    /** Coaches must keep the sport of every active team they are assigned to. */
    private function ensureNotUsedByActiveTeam(CoachSport $coachSport, string $field, string $message): void
    {
        $team = CoachAssignment::query()
            ->where('coach_id', $coachSport->coach_id)
            ->where('is_current', true)
            ->whereNull('removed_at')
            ->whereHas('team', fn ($query) => $query
                ->where('sport_id', $coachSport->sport_id)
                ->where('is_active', true)
                ->whereNull('deleted_at')
            )
            ->with('team:id,name,sport_id')
            ->first()
            ?->team;

        if ($team === null) {
            return;
        }

        throw ValidationException::withMessages([
            $field => [
                __($message, [
                    'sport' => $coachSport->sport->name,
                    'team' => $team->name,
                ]),
            ],
        ]);
    }
}
