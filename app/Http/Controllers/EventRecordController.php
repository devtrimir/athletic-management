<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\EventParticipants\SaveEventRecordRequest;
use App\Models\Event;
use App\Models\EventRecord;
use App\Models\Member;
use App\Models\Participation;
use App\Models\Tournament;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;

/** The record that an athlete, or all who took part in a team event, set with their result. */
class EventRecordController extends Controller
{
    public function save(SaveEventRecordRequest $request, Tournament $tournament, Event $event, Participation $participation): RedirectResponse
    {
        Gate::authorize('update', $tournament);

        $validated = $request->validated();
        $holderId = $validated['previous_holder_member_id'] ?? null;
        // The name is kept with the record, so lists do not have to look it up.
        $holderName = $holderId !== null
            ? Member::withTrashed()->findOrFail($holderId)->full_name
            : ($validated['previous_holder_name'] ?? null);

        DB::transaction(function () use ($tournament, $event, $participation, $validated, $holderId, $holderName): void {
            $record = $participation->eventRecord ?? new EventRecord([
                'organization_id' => $tournament->organization_id,
                'event_id' => $event->id,
            ]);

            $record->fill([
                'previous_record' => $validated['previous_record'] ?? null,
                'previous_holder_member_id' => $holderId,
                'previous_holder_name' => $holderName,
                'new_record' => $validated['new_record'],
                'remarks' => $validated['remarks'] ?? null,
            ])->save();

            $participation->sharingResult()->update(['event_record_id' => $record->id]);
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Record saved.')]);

        return back();
    }

    public function destroy(Tournament $tournament, Event $event, Participation $participation): RedirectResponse
    {
        Gate::authorize('update', $tournament);

        // The database clears the link of everyone who set the record.
        $participation->eventRecord?->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Record removed.')]);

        return back();
    }
}
