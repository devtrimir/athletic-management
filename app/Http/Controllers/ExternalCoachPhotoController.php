<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\ExternalCoaches\SaveExternalCoach;
use App\Http\Requests\ExternalCoaches\StoreExternalCoachPhotoRequest;
use App\Models\ExternalCoach;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;

class ExternalCoachPhotoController extends Controller
{
    public function store(StoreExternalCoachPhotoRequest $request, ExternalCoach $externalCoach, SaveExternalCoach $saveExternalCoach): RedirectResponse
    {
        Gate::authorize('update', $externalCoach);

        $saveExternalCoach->replacePhoto($externalCoach, $request->file('photo'));

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Photo updated.')]);

        return back(fallback: route('external-coaches.show', $externalCoach));
    }

    public function destroy(ExternalCoach $externalCoach, SaveExternalCoach $saveExternalCoach): RedirectResponse
    {
        Gate::authorize('update', $externalCoach);

        $saveExternalCoach->replacePhoto($externalCoach, null);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Photo removed.')]);

        return back(fallback: route('external-coaches.show', $externalCoach));
    }
}
