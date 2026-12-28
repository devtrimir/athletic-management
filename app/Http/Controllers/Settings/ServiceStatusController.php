<?php

declare(strict_types=1);

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\StoreServiceStatusRequest;
use App\Http\Requests\Settings\UpdateServiceStatusRequest;
use App\Models\ServiceStatus;
use App\Support\ServiceStatusUsage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ServiceStatusController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', ServiceStatus::class);

        $people = ServiceStatusUsage::people();
        $used = ServiceStatusUsage::modulesByCode();

        return Inertia::render('settings/service-statuses/index', [
            'statuses' => ServiceStatus::ordered()->get()->map(fn (ServiceStatus $status): array => [
                ...$status->toArray(),
                'people' => (object) ($people[$status->code] ?? []),
                'is_used' => isset($used[$status->code]),
            ]),
        ]);
    }

    public function create(): Response
    {
        Gate::authorize('create', ServiceStatus::class);

        return Inertia::render('settings/service-statuses/create');
    }

    public function store(StoreServiceStatusRequest $request): RedirectResponse
    {
        Gate::authorize('create', ServiceStatus::class);

        ServiceStatus::create($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Status created.')]);

        return to_route('service-statuses.index');
    }

    public function edit(ServiceStatus $serviceStatus): Response
    {
        Gate::authorize('update', $serviceStatus);

        return Inertia::render('settings/service-statuses/edit', [
            'status' => $serviceStatus,
        ]);
    }

    public function update(UpdateServiceStatusRequest $request, ServiceStatus $serviceStatus): RedirectResponse
    {
        Gate::authorize('update', $serviceStatus);

        $data = $request->validated();

        $serviceStatus->update($serviceStatus->is_protected ? Arr::only($data, ['name', 'name_en', 'sort_order']) : $data);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Status updated.')]);

        return to_route('service-statuses.index');
    }

    public function destroy(ServiceStatus $serviceStatus): RedirectResponse
    {
        Gate::authorize('delete', $serviceStatus);

        $isUsed = isset(ServiceStatusUsage::modulesByCode()[$serviceStatus->code]);

        if ($serviceStatus->is_protected || $isUsed) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => __('This status is still in use and cannot be deleted. Switch it off instead.'),
            ]);

            return to_route('service-statuses.index');
        }

        $serviceStatus->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Status deleted.')]);

        return to_route('service-statuses.index');
    }
}
