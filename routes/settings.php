<?php

use App\Http\Controllers\Settings\CompetitionController;
use App\Http\Controllers\Settings\DesignationController;
use App\Http\Controllers\Settings\DistrictController;
use App\Http\Controllers\Settings\GameLevelController;
use App\Http\Controllers\Settings\NisMasterController;
use App\Http\Controllers\Settings\OrganizationController;
use App\Http\Controllers\Settings\PointSchemeController;
use App\Http\Controllers\Settings\ProfileController;
use App\Http\Controllers\Settings\ProfileTabsController;
use App\Http\Controllers\Settings\RankController;
use App\Http\Controllers\Settings\RoleController;
use App\Http\Controllers\Settings\SecurityController;
use App\Http\Controllers\Settings\ServiceStatusController;
use App\Http\Controllers\Settings\SportController;
use App\Http\Controllers\Settings\SportSessionController;
use App\Http\Controllers\Settings\TournamentTierController;
use App\Http\Controllers\Settings\UnitController;
use App\Http\Controllers\Settings\UnitTypeController;
use App\Http\Controllers\Settings\UserController;
use Illuminate\Auth\Middleware\RequirePassword;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth'])->group(function () {
    Route::redirect('settings', '/settings/profile');

    Route::get('settings/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('settings/profile', [ProfileController::class, 'update'])->name('profile.update');
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::delete('settings/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::get('settings/security', [SecurityController::class, 'edit'])
        ->middleware(RequirePassword::class)
        ->name('security.edit');

    Route::put('settings/password', [SecurityController::class, 'update'])
        ->middleware('throttle:6,1')
        ->name('user-password.update');

    Route::inertia('settings/appearance', 'settings/appearance')->name('appearance.edit');
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('settings/organisation', [OrganizationController::class, 'edit'])->name('organisation.edit');
    Route::patch('settings/organisation', [OrganizationController::class, 'update'])->name('organisation.update');

    Route::resource('settings/sessions', SportSessionController::class)
        ->except(['show'])
        ->names('sessions');

    Route::resource('settings/sports', SportController::class)
        ->names('sports');

    Route::resource('settings/units', UnitController::class)
        ->except(['show'])
        ->names('units');

    Route::resource('settings/unit-types', UnitTypeController::class)
        ->except(['show'])
        ->names('unit-types');

    Route::resource('settings/service-statuses', ServiceStatusController::class)
        ->except(['show'])
        ->names('service-statuses');

    Route::get('settings/profile-tabs', [ProfileTabsController::class, 'edit'])->name('profile-tabs.edit');
    Route::patch('settings/profile-tabs', [ProfileTabsController::class, 'update'])->name('profile-tabs.update');

    Route::resource('settings/districts', DistrictController::class)
        ->except(['show'])
        ->names('districts');

    Route::resource('settings/tournament-tiers', TournamentTierController::class)
        ->except(['show'])
        ->names('tournament-tiers');

    Route::resource('settings/game-levels', GameLevelController::class)
        ->only(['index', 'store', 'update', 'destroy'])
        ->parameters(['game-levels' => 'gameLevel'])
        ->names('game-levels');
    Route::resource('settings/competitions', CompetitionController::class)
        ->only(['store', 'update', 'destroy'])
        ->names('competitions');

    Route::resource('settings/point-schemes', PointSchemeController::class)
        ->only(['index', 'store', 'show', 'update', 'destroy'])
        ->parameters(['point-schemes' => 'pointScheme'])
        ->names('point-schemes');

    Route::resource('settings/nis-masters', NisMasterController::class)
        ->only(['index', 'store'])
        ->names('nis-masters');

    Route::resource('settings/ranks', RankController::class)
        ->except(['show'])
        ->names('ranks');
    Route::post('settings/ranks/inline', [RankController::class, 'storeInline'])
        ->name('ranks.inline.store');

    Route::resource('settings/designations', DesignationController::class)
        ->except(['show'])
        ->names('designations');
    Route::post('settings/designations/inline', [DesignationController::class, 'storeInline'])
        ->name('designations.inline.store');

    Route::resource('settings/users', UserController::class)
        ->except(['show'])
        ->names('users');

    Route::post('settings/users/{user}/roles', [UserController::class, 'updateRoles'])
        ->name('users.updateRoles');

    Route::resource('settings/roles', RoleController::class)
        ->except(['edit'])
        ->names('roles');

    Route::post('settings/roles/{role}/permissions', [RoleController::class, 'updatePermissions'])
        ->name('roles.updatePermissions');
});
