<?php

namespace App\Providers;

use App\Auth\Rbac;
use App\Models\Achievement;
use App\Support\FormValidator;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Relations\Relation;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->singleton(Rbac::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureMorphMap();
        $this->configureDefaults();
        $this->loadAreaTranslations();

        Validator::resolver(fn (...$arguments): FormValidator => new FormValidator(...$arguments));
    }

    /**
     * The texts are split by area of the app, one folder with a file per language each.
     */
    protected function loadAreaTranslations(): void
    {
        foreach (File::directories(lang_path('areas')) as $directory) {
            $this->loadJsonTranslationsFrom($directory);
        }
    }

    protected function configureMorphMap(): void
    {
        Relation::morphMap([
            'achievement' => Achievement::class,
        ]);
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
