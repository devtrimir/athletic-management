<?php

declare(strict_types=1);

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\UpdateProfileTabsRequest;
use App\Models\Organization;
use App\Support\Organisation;
use App\Support\ProfileTabs;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ProfileTabsController extends Controller
{
    /** The hidden tabs themselves are shared with every page. */
    public function edit(): Response
    {
        Gate::authorize('view', $this->organization());

        return Inertia::render('settings/profile-tabs/edit', [
            'modules' => ProfileTabs::MODULES,
        ]);
    }

    public function update(UpdateProfileTabsRequest $request): RedirectResponse
    {
        $organization = $this->organization();

        Gate::authorize('update', $organization);

        $organization->update($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Profile tabs updated.')]);

        return to_route('profile-tabs.edit');
    }

    private function organization(): Organization
    {
        return Organisation::current() ?? abort(404);
    }
}
