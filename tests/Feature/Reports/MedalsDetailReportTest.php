<?php

declare(strict_types=1);

use App\Models\Achievement;
use App\Models\AchievementBenefit;
use App\Models\District;
use App\Models\Event;
use App\Models\Member;
use App\Models\Organization;
use App\Models\Participation;
use App\Models\Sport;
use App\Models\SportSession;
use App\Models\Team;
use App\Models\TeamMember;
use App\Models\Tournament;
use App\Models\TournamentTier;
use App\Models\Unit;
use App\Services\Reports\MedalsDetailReport;
use App\Support\Reports\ReportTable;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

function detailTeamMedal(Organization $org, ?SportSession $session = null): array
{
    $tier = TournamentTier::firstOrCreate(
        ['code' => 'NATIONAL'],
        ['label_hi' => 'NATIONAL', 'label_en' => 'National', 'weight' => 80],
    );
    $session ??= SportSession::factory()->create(['organization_id' => $org->id]);
    $sport = Sport::factory()->create(['organization_id' => $org->id]);
    $team = Team::factory()->create([
        'organization_id' => $org->id,
        'session_id' => $session->id,
        'sport_id' => $sport->id,
    ]);
    $members = Member::factory()->count(2)->create(['organization_id' => $org->id]);

    foreach ($members as $member) {
        TeamMember::factory()->create([
            'team_id' => $team->id,
            'member_id' => $member->id,
            'session_id' => $session->id,
        ]);
    }

    $tournament = Tournament::factory()->create([
        'organization_id' => $org->id,
        'session_id' => $session->id,
        'tier_id' => $tier->id,
        'sport_id' => $sport->id,
    ]);
    $event = Event::factory()->create([
        'tournament_id' => $tournament->id,
        'sport_id' => $sport->id,
        'event_type' => 'team',
    ]);
    $achievements = [];
    foreach ($members as $m) {
        $participation = Participation::factory()->create([
            'member_id' => $m->id,
            'team_id' => $team->id,
            'event_id' => $event->id,
            'session_id' => $session->id,
        ]);
        $achievements[] = Achievement::factory()->create([
            'participation_id' => $participation->id,
            'medal_type' => 'GOLD',
        ]);
    }

    return compact('team', 'members', 'achievements', 'event');
}

test('detail report expands team event medals to lineup members', function (): void {
    $org = Organization::factory()->create();
    $setup = detailTeamMedal($org);
    $report = app(MedalsDetailReport::class);

    $rows = $report->run($org->id, []);

    expect($rows)->toHaveCount(2);
    expect($rows->pluck('member.id')->all())->toEqualCanonicalizing($setup['members']->pluck('id')->all());
    expect($rows->pluck('member.team_name')->unique()->values()->all())->toBe([$setup['team']->name]);
    expect($rows->pluck('event.event_type')->unique()->values()->all())->toBe(['team']);
});

test('detail report keeps team event lineup rows grouped together', function (): void {
    $org = Organization::factory()->create();
    $session = SportSession::factory()->create(['organization_id' => $org->id]);
    $first = detailTeamMedal($org, $session);
    $second = detailTeamMedal($org, $session);
    $report = app(MedalsDetailReport::class);

    $first['members'][0]->update(['full_name' => 'Zara Singh']);
    $first['members'][1]->update(['full_name' => 'Aarav Singh']);
    $second['members'][0]->update(['full_name' => 'Mohan Singh']);
    $second['members'][1]->update(['full_name' => 'Nisha Singh']);

    $rows = $report->run($org->id, ['session_ids' => [$session->id]]);

    expect($rows->pluck('event.id')->chunk(2)->map->unique()->map->count()->all())->toBe([1, 1]);
});

test('detail medal counts count a team event medal once', function (): void {
    $org = Organization::factory()->create();
    detailTeamMedal($org);
    $report = app(MedalsDetailReport::class);

    expect($report->countByType($org->id, []))->toMatchArray([
        'GOLD' => 1,
        'SILVER' => 0,
        'BRONZE' => 0,
        'MERIT' => 0,
    ]);
});

test('detail medal counts collapse duplicate team event medal rows', function (): void {
    $org = Organization::factory()->create();
    $setup = detailTeamMedal($org);
    $participation = Participation::findOrFail($setup['achievements'][0]->participation_id);

    Achievement::factory()->create([
        'participation_id' => $participation->id,
        'medal_type' => 'GOLD',
    ]);

    $report = app(MedalsDetailReport::class);

    expect($report->countByType($org->id, []))->toMatchArray([
        'GOLD' => 1,
        'SILVER' => 0,
        'BRONZE' => 0,
        'MERIT' => 0,
    ]);
});

test('detail medal counts apply unit filter to team event lineup members', function (): void {
    $org = Organization::factory()->create();
    $unit = Unit::factory()->create(['organization_id' => $org->id]);
    $setup = detailTeamMedal($org);
    $setup['members']->first()->update(['current_unit_id' => $unit->id]);
    $report = app(MedalsDetailReport::class);

    expect($report->countByType($org->id, ['unit_id' => $unit->id]))->toMatchArray([
        'GOLD' => 1,
        'SILVER' => 0,
        'BRONZE' => 0,
        'MERIT' => 0,
    ]);
});

test('a medal with several benefits is listed once with all of them', function (): void {
    $org = Organization::factory()->create();
    [$achievement] = detailTeamMedal($org)['achievements'];
    AchievementBenefit::factory()->promotion()->create(['benefitable_id' => $achievement->id, 'benefit_date' => '2026-01-10']);
    AchievementBenefit::factory()->cashAward()->create(['benefitable_id' => $achievement->id, 'benefit_date' => '2026-02-10']);

    $rows = app(MedalsDetailReport::class)->run($org->id, []);

    expect($rows)->toHaveCount(2)
        ->and(collect($rows->firstWhere('id', $achievement->id)['benefits'])->pluck('benefit_type')->all())
        ->toBe(['PROMOTION', 'CASH_AWARD'])
        ->and($rows->firstWhere('id', '!=', $achievement->id)['benefits'])->toBe([]);
});

test('the benefit filters must match on the same benefit', function (): void {
    $org = Organization::factory()->create();
    [$achievement] = detailTeamMedal($org)['achievements'];
    AchievementBenefit::factory()->promotion()->create(['benefitable_id' => $achievement->id, 'benefit_date' => '2026-01-10']);
    AchievementBenefit::factory()->cashAward()->create(['benefitable_id' => $achievement->id, 'benefit_date' => '2026-02-10']);

    $count = fn (array $filters): int => app(MedalsDetailReport::class)->run($org->id, $filters)->count();

    expect($count(['benefit_types' => ['PROMOTION', 'CASH_AWARD']]))->toBe(1)
        ->and($count(['benefit_types' => ['CASH_AWARD'], 'benefit_date_from' => '2026-02-01']))->toBe(1)
        ->and($count(['benefit_types' => ['PROMOTION'], 'benefit_date_from' => '2026-02-01']))->toBe(0);
});

test('the players of a team share the number and the cells of their medal', function (): void {
    $org = Organization::factory()->create();
    $session = SportSession::factory()->create(['organization_id' => $org->id]);
    detailTeamMedal($org, $session);
    detailTeamMedal($org, $session);

    $rows = ReportTable::build(app(MedalsDetailReport::class), $org->id, [])->rows;

    expect(array_column($rows, 'number'))->toBe([1, 1, 2, 2])
        ->and(array_column(array_column($rows, 'spans'), 'sno'))->toBe([2, 0, 2, 0])
        ->and(array_column(array_column($rows, 'spans'), 'medal'))->toBe([2, 0, 2, 0])
        // The same session for all four, but each player has their own name.
        ->and(array_column(array_column($rows, 'spans'), 'session'))->toBe([4, 0, 0, 0])
        ->and($rows[0]['spans'])->not->toHaveKey('member');
});

test('a shared cell covers at most eight rows, so a printed page always shows its text', function (): void {
    $org = Organization::factory()->create();
    $setup = detailTeamMedal($org);

    foreach (Member::factory()->count(8)->create(['organization_id' => $org->id]) as $member) {
        $participation = Participation::factory()->create([
            'member_id' => $member->id,
            'event_id' => $setup['event']->id,
        ]);
        Achievement::factory()->create(['participation_id' => $participation->id, 'medal_type' => 'GOLD']);
    }

    $rows = ReportTable::build(app(MedalsDetailReport::class), $org->id, [])->rows;

    expect(array_column(array_column($rows, 'spans'), 'medal'))->toBe([8, 0, 0, 0, 0, 0, 0, 0, 2, 0]);
});

test('an athlete posted in a district has that district as posting', function (): void {
    $org = Organization::factory()->create();
    $district = District::factory()->create();
    detailTeamMedal($org)['members']->each->update(['current_unit_id' => null, 'posting_district_id' => $district->id]);

    $rows = app(MedalsDetailReport::class)->run($org->id, []);

    expect($rows->pluck('member.posting')->unique()->all())->toBe([$district->name]);
});

test('the numbers continue on the next page', function (): void {
    $org = Organization::factory()->create();
    detailTeamMedal($org);
    detailTeamMedal($org);
    request()->merge(['page' => 2]);

    $page = app(MedalsDetailReport::class)->paginate($org->id, [], 2);

    expect($page->total())->toBe(4)
        ->and(collect($page->items())->pluck('number')->all())->toBe([2, 2])
        ->and($page->items()[0]['cells'])->toHaveKeys(['medal', 'member', 'event', 'tournament']);
});
