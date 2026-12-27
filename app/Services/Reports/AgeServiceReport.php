<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Support\Members\Age;
use App\Support\Members\JoiningDate;
use App\Support\Members\PlayerCategory;
use App\Support\RankLabels;
use App\Support\Reports\Athletes;
use App\Support\Reports\PlayerStatus;
use App\Support\Reports\Posting;
use App\Support\Reports\ReportColumn;
use Illuminate\Support\Collection;
use Illuminate\Validation\Rule;
use stdClass;

/** Age and Service: age, years of service and expected retirement of the athletes who have not left the service. */
class AgeServiceReport implements Report
{
    public function __construct(private readonly RankLabels $ranks) {}

    /** @return array<string, list<mixed>> The filters of this report, besides the sport. */
    public static function filterRules(): array
    {
        return [
            'posting' => ['nullable', 'string', Posting::RULE],
            'age_group' => ['nullable', 'integer', Rule::in(array_keys(Age::groups()))],
        ];
    }

    /** @return list<array{value: string, label: string}> */
    public static function ageGroupOptions(): array
    {
        $options = [];

        foreach (Age::groups() as $start => $name) {
            $options[] = ['value' => (string) $start, 'label' => $name];
        }

        return $options;
    }

    /**
     * The oldest first, as they retire first; those without a date of birth come last.
     *
     * @param  array{sport_id?: int|null, posting?: string|null, player_status?: string|null, age_group?: int|string|null}  $filters
     * @return Collection<int, array<string, mixed>>
     */
    public function run(int $orgId, array $filters): Collection
    {
        $ageGroup = $filters['age_group'] ?? null;

        $athletes = Athletes::query($orgId, $filters)->addSelect(['m.dob', 'm.joining_date']);
        PlayerStatus::withoutLeavers(PlayerStatus::apply($athletes, $filters['player_status'] ?? null));

        return $athletes
            ->get()
            ->filter(fn (stdClass $athlete): bool => $ageGroup === null || Age::group($athlete->dob) === (int) $ageGroup)
            ->sort(fn (stdClass $a, stdClass $b): int => [$a->dob === null, $a->dob] <=> [$b->dob === null, $b->dob]
                ?: strcmp($a->name, $b->name))
            ->map(fn (stdClass $athlete): array => $this->row($athlete))
            ->values();
    }

    /** @return list<ReportColumn> */
    public function columns(array $filters): array
    {
        return [
            new ReportColumn('name', __('Name'), required: true, type: ReportColumn::PROFILE, memberIdPath: 'id'),
            new ReportColumn('pno', __('PNO')),
            new ReportColumn('rank', __('Rank'), format: $this->ranks->label(...)),
            new ReportColumn('posting', __('Posting')),
            PlayerStatus::column(),
            new ReportColumn('category', __('Category'), hiddenByDefault: true, format: PlayerCategory::label(...)),
            new ReportColumn('dob', __('Date of birth'), permission: 'members.view', format: ReportColumn::dateText(...)),
            new ReportColumn('age', __('Age')),
            new ReportColumn('joining_date', __('Joining Date'), format: ReportColumn::dateText(...)),
            new ReportColumn('service', __('Years of service')),
            new ReportColumn('retirement', __('Expected retirement'), format: ReportColumn::dateText(...)),
        ];
    }

    /** @return array<string, mixed> */
    private function row(stdClass $athlete): array
    {
        return [
            ...(array) $athlete,
            'age' => Age::years($athlete->dob),
            'service' => JoiningDate::yearsOfService($athlete->joining_date, today()->toDateString()),
            'retirement' => Age::retirementDate($athlete->dob),
        ];
    }
}
