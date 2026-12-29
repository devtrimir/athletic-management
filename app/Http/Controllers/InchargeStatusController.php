<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\Incharges\ChangeInchargeStatusRequest;
use App\Models\Incharge;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;

class InchargeStatusController extends Controller
{
    public function store(ChangeInchargeStatusRequest $request, Incharge $incharge): RedirectResponse
    {
        Gate::authorize('update', $incharge);

        DB::transaction(function () use ($request, $incharge): void {
            $incharge->statusHistory()->create([
                ...$request->validated(),
                'recorded_by' => $request->user()->id,
            ]);

            $incharge->update(['status' => $request->validated('status')]);
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Status updated.')]);

        return to_route('incharges.status', $incharge);
    }
}
