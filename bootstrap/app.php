<?php

use App\Console\Commands\ExternalCoaching\MarkMissingAttendanceCommand;
use App\Http\Middleware\EnsureExternalCoachIsActive;
use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\RedirectHiddenProfileTab;
use App\Http\Middleware\RequirePermission;
use App\Http\Middleware\RequireRole;
use App\Http\Middleware\SetLocale;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Cookie\Middleware\EncryptCookies;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Illuminate\Session\Middleware\StartSession;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        channels: __DIR__.'/../routes/channels.php',
        health: '/up',
    )
    ->withSchedule(function (Schedule $schedule): void {
        $schedule->command(MarkMissingAttendanceCommand::class, ['--queue'])
            ->dailyAt('00:00')
            ->onOneServer()
            ->timezone('Asia/Kolkata')
            ->withoutOverlapping(60)
            ->name('external-coaching:mark-missing-attendance');
    })
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->encryptCookies(except: ['appearance', 'sidebar_state', 'section_menu', 'table_columns']);

        $middleware->redirectGuestsTo(fn (Request $request): string => $request->is('external-coach/*')
            ? route('external-coach.login')
            : route('login'));

        $middleware->redirectUsersTo(fn (Request $request): string => $request->is('external-coach/*')
            ? route('external-coach.dashboard')
            : route('dashboard'));

        $middleware->alias([
            'external.coach.active' => EnsureExternalCoachIsActive::class,
            'role' => RequireRole::class,
            'permission' => RequirePermission::class,
        ]);

        $middleware->web(append: [
            HandleAppearance::class,
            SetLocale::class,
            HandleInertiaRequests::class,
            // After Inertia, which keeps the message of a saved form through the redirect.
            RedirectHiddenProfileTab::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);

        $middleware->api(prepend: [
            EncryptCookies::class,
            StartSession::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();
