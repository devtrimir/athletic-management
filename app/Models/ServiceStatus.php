<?php

namespace App\Models;

use App\Concerns\Auditable;
use App\Observers\AuditObserver;
use Database\Factories\ServiceStatusFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * Status of an athlete, coach or team in-charge, such as retired. The records of
 * people hold the code; the names and the choices come from here.
 *
 * @property int $id
 * @property string $code
 * @property string $name
 * @property string|null $name_en
 * @property list<string> $modules
 * @property bool $has_left
 * @property bool $is_active
 * @property int $sort_order
 * @property Carbon $created_at
 * @property Carbon $updated_at
 * @property-read string $label
 * @property-read bool $is_protected
 */
#[Fillable(['code', 'name', 'name_en', 'modules', 'has_left', 'is_active', 'sort_order'])]
#[ObservedBy([AuditObserver::class])]
class ServiceStatus extends Model
{
    /** @use HasFactory<ServiceStatusFactory> */
    use Auditable, HasFactory;

    /** Where a status can be used; the names are the tables of the people. */
    public const MODULES = ['members', 'coaches', 'incharges'];

    /** The app itself sets and checks these two, so they can only be renamed and moved. */
    public const PROTECTED_CODES = ['ACTIVE', 'INACTIVE'];

    /** @var list<string> */
    protected $appends = ['label', 'is_protected'];

    protected function casts(): array
    {
        return [
            'modules' => 'array',
            'has_left' => 'boolean',
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    /**
     * The name in the language of the user.
     *
     * @return Attribute<string, never>
     */
    protected function label(): Attribute
    {
        return Attribute::make(get: fn (): string => app()->getLocale() === 'en' ? ($this->name_en ?: $this->name) : $this->name);
    }

    /** @return Attribute<bool, never> */
    protected function isProtected(): Attribute
    {
        return Attribute::make(get: fn (): bool => in_array($this->code, self::PROTECTED_CODES, true));
    }

    /**
     * @param  Builder<ServiceStatus>  $query
     * @return Builder<ServiceStatus>
     */
    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    /**
     * @param  Builder<ServiceStatus>  $query
     * @return Builder<ServiceStatus>
     */
    public function scopeOrdered(Builder $query): Builder
    {
        return $query->orderBy('sort_order')->orderBy('id');
    }

    /** @return list<string> Every status of a module, to filter its records. */
    public static function codes(string $module): array
    {
        return self::query()->whereJsonContains('modules', $module)->ordered()->pluck('code')->all();
    }

    /** @return list<string> The statuses that can still be given to a person. */
    public static function offeredCodes(string $module): array
    {
        return self::query()->active()->whereJsonContains('modules', $module)->ordered()->pluck('code')->all();
    }

    /** @return list<string> The statuses of those who are no longer in service. */
    public static function leftCodes(): array
    {
        return self::query()->where('has_left', true)->ordered()->pluck('code')->all();
    }

    /** @return array<string, string> Code => name in the language of the user. */
    public static function labels(): array
    {
        return self::query()->ordered()->get()->pluck('label', 'code')->all();
    }
}
