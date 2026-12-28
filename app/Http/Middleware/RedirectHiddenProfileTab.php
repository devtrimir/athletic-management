<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Support\ProfileTabs;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

/**
 * Opens the overview instead of a tab that is hidden in Settings. Old links, and the
 * pages that return to a tab after saving, still lead to the person or team.
 */
class RedirectHiddenProfileTab
{
    public function handle(Request $request, Closure $next): Response
    {
        $route = $request->route();
        $tab = (string) $route?->getName();

        // The first check saves a query on every page that is not such a tab.
        if (! in_array($tab, ProfileTabs::names(), true) || ! in_array($tab, ProfileTabs::hidden(), true)) {
            return $next($request);
        }

        // By position, because the overview can have another name for the same record.
        return to_route(Str::before($tab, '.').'.show', [...array_values($route->originalParameters()), ...$request->query()]);
    }
}
