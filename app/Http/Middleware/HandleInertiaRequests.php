<?php

namespace App\Http\Middleware;

use App\Auth\Rbac;
use App\Models\ServiceStatus;
use App\Models\User;
use App\Support\Organisation;
use App\Support\ProfileTabs;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Lang;
use Inertia\Inertia;
use Inertia\Middleware;
use Inertia\OnceProp;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'organisation' => fn (): array => ['name' => Organisation::name()],
            'auth' => [
                'user' => $user,
                'permissions' => fn (): array => $user instanceof User && $user->organization_id
                    ? app(Rbac::class)->userPermissions($user, $user->organization_id)->all()
                    : [],
            ],
            'locale' => fn (): string => app()->getLocale(),
            'flash' => fn (): array => [
                'toast' => $request->session()->get('flash.toast'),
                'import_id' => $request->session()->get('flash.import_id'),
            ],
            'sidebarState' => $this->sidebarState($request),
            'isSectionMenuRail' => $request->cookie('section_menu') === 'rail',
            'tableColumns' => $this->tableColumns($request),
            'hiddenProfileTabs' => fn (): array => ProfileTabs::hidden(),
            'serviceStatuses' => fn (): array => $this->serviceStatuses()
                ->map(fn (ServiceStatus $status): array => $status->only(['code', 'modules', 'is_active']))
                ->all(),
        ];
    }

    /**
     * The texts are large, so the browser gets them once and keeps them. The key holds the
     * language, because the browser needs the other texts after a change of language. It also
     * holds the names of the statuses, which are part of the texts and can change in Settings.
     *
     * @return array<string, OnceProp>
     */
    public function shareOnce(Request $request): array
    {
        return [
            ...parent::shareOnce($request),
            'translations' => Inertia::once(fn (): array => [...$this->loadTranslations(), ...$this->statusNames()])
                ->as('translations-'.app()->getLocale().'-'.md5(serialize($this->statusNames()))),
        ];
    }

    /**
     * Saved size of the sidebar. 'false' is what the cookie held for a hidden sidebar before the icon rail was added.
     */
    private function sidebarState(Request $request): string
    {
        return match ($request->cookie('sidebar_state')) {
            'rail' => 'rail',
            'rail-opening' => 'rail-opening',
            'hidden', 'false' => 'hidden',
            default => 'expanded',
        };
    }

    /**
     * The table columns the user chose, exactly as the browser saved them. The browser code reads and checks them.
     */
    private function tableColumns(Request $request): ?string
    {
        $saved = $request->cookie('table_columns');

        return is_string($saved) ? $saved : null;
    }

    /**
     * All texts of the current locale, from every folder in resources/lang/areas.
     *
     * @return array<string, string>
     */
    private function loadTranslations(): array
    {
        return Lang::getLoader()->load(app()->getLocale(), '*', '*');
    }

    /** @return array<string, string> Such as "service_status.RETIRED"; the browser finds them with `statusLabel()`. */
    private function statusNames(): array
    {
        return $this->serviceStatuses()
            ->mapWithKeys(fn (ServiceStatus $status): array => ["service_status.{$status->code}" => $status->label])
            ->all();
    }

    /** @return Collection<int, ServiceStatus> */
    private function serviceStatuses(): Collection
    {
        return once(fn (): Collection => ServiceStatus::ordered()->get());
    }
}
