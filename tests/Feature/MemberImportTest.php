<?php

declare(strict_types=1);

use App\Exports\MemberImportTemplateExport;
use App\Models\District;
use App\Models\Import;
use App\Models\Member;
use App\Models\Organization;
use App\Models\Permission;
use App\Models\Rank;
use App\Models\Role;
use App\Models\Sport;
use App\Models\TournamentTier;
use App\Models\Unit;
use App\Models\UnitType;
use App\Models\User;
use App\Support\Members\MemberImportSchema;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Maatwebsite\Excel\Facades\Excel;
use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Shared\Date;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;

uses(RefreshDatabase::class);

beforeEach(function () {
    // Mirror production: the tournament tier master is always seeded and the
    // member import resolves player levels against it.
    TournamentTier::upsert([
        ['code' => 'INTERNATIONAL', 'label_hi' => 'अंतर्राष्ट्रीय', 'label_en' => 'International', 'weight' => 100],
        ['code' => 'NATIONAL', 'label_hi' => 'राष्ट्रीय', 'label_en' => 'National', 'weight' => 80],
        ['code' => 'AIPSC', 'label_hi' => 'अखिल भारतीय पुलिस खेल', 'label_en' => 'AIPSC', 'weight' => 70],
        ['code' => 'STATE', 'label_hi' => 'राज्यस्तरीय', 'label_en' => 'State', 'weight' => 60],
        ['code' => 'ZONAL', 'label_hi' => 'क्षेत्रीय', 'label_en' => 'Zonal', 'weight' => 40],
        ['code' => 'OTHER', 'label_hi' => 'अन्य', 'label_en' => 'Other', 'weight' => 10],
    ], uniqueBy: ['code']);

    // Mirror production: the ranks master is always seeded and the member
    // import resolves rank / initial rank dropdown values against it.
    Rank::create([
        'code' => 'CONSTABLE',
        'name' => 'आरक्षी / सिपाही',
        'name_en' => 'Police Constable',
        'short_name' => 'Constable',
        'rank_order' => 10,
        'aliases' => ['Sipahi', 'Police Constable', 'आरक्षी', 'सिपाही'],
        'is_active' => true,
    ]);
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function importUser(string ...$permissions): User
{
    $org = Organization::factory()->create();
    $user = User::factory()->create(['organization_id' => $org->id]);

    if (count($permissions) > 0) {
        $role = Role::factory()->create(['organization_id' => $org->id]);
        DB::table('user_role')->insert(['user_id' => $user->id, 'role_id' => $role->id, 'organization_id' => $org->id]);

        foreach ($permissions as $code) {
            $perm = Permission::firstOrCreate(
                ['code' => $code],
                ['group' => explode('.', $code)[0], 'name_hi' => $code, 'name_en' => $code],
            );
            DB::table('role_permission')->insert(['role_id' => $role->id, 'permission_id' => $perm->id]);
        }
    }

    return $user;
}

/**
 * A data row keyed by column key, returned in schema column order.
 *
 * @param  array<string, string|null>  $overrides
 * @return list<string|null>
 */
function importRow(array $overrides = [], string $templateType = MemberImportSchema::TEMPLATE_TYPE_STANDARD): array
{
    // PNO is required; default to a unique one so multi-row fixtures import.
    static $pnoSequence = 210700000;

    $row = array_merge([
        'pno' => (string) ++$pnoSequence,
        'full_name' => 'टेस्ट खिलाड़ी',
        'father_name' => null,
        'gender' => 'M',
        'dob' => '10.05.1999',
        'rank' => null,
        'mobile' => null,
        'player_category' => 'GD',
        'player_level' => 'ZONAL',
        'home_district' => null,
        'other_home_district' => null,
        'posting_district' => null,
        'unit_type' => null,
        'unit' => null,
        'joining_date' => null,
        'blood_group' => null,
        'caste' => null,
        'initial_rank' => null,
        'sport' => null,
        'sport_event' => null,
        'team_since' => null,
        'home_address' => null,
    ], $overrides);

    return array_map(
        static fn (array $column): ?string => $row[$column['key']] ?? null,
        MemberImportSchema::columns($templateType),
    );
}

/**
 * Build a real .xlsx upload from the given data rows.
 *
 * @param  list<list<string|null>>  $rows
 * @param  list<string>|null  $header
 */
function importFile(array $rows, ?array $header = null, string $filename = 'members.xlsx'): UploadedFile
{
    if ($header === null) {
        $firstRow = $rows[0] ?? null;
        $header = ($firstRow !== null && count($firstRow) === count(MemberImportSchema::columns(MemberImportSchema::TEMPLATE_TYPE_EXTENDED)))
            ? MemberImportSchema::headings(MemberImportSchema::TEMPLATE_TYPE_EXTENDED)
            : MemberImportSchema::headings(MemberImportSchema::TEMPLATE_TYPE_STANDARD);
    }

    $spreadsheet = new Spreadsheet;
    $sheet = $spreadsheet->getActiveSheet();
    $sheet->setTitle('Members');
    $sheet->fromArray($header, null, 'A1');

    $rowNumber = 2;
    foreach ($rows as $row) {
        $sheet->fromArray($row, null, "A{$rowNumber}");
        $rowNumber++;
    }

    $path = tempnam(sys_get_temp_dir(), 'member-import-').'.xlsx';
    (new Xlsx($spreadsheet))->save($path);

    return new UploadedFile($path, $filename, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', null, true);
}

// ---------------------------------------------------------------------------
// Template download
// ---------------------------------------------------------------------------

test('template download requires the imports.run permission', function () {
    $user = importUser();

    $this->actingAs($user)
        ->get(route('members.import.template'))
        ->assertForbidden();
});

test('template download returns an xlsx with the schema headings', function () {
    $user = importUser('imports.run');

    $response = $this->actingAs($user)->get(route('members.import.template'));

    $response->assertOk();
    expect($response->headers->get('content-disposition'))->toContain('athlete-import-template-'.now()->format('Y-m-d').'.xlsx');
});

test('template has db-backed dropdowns and date-formatted columns', function () {
    $user = importUser('imports.run');
    $district = District::factory()->create();
    $pacType = UnitType::where('code', 'PAC')->firstOrFail();
    $unit = Unit::factory()->create(['organization_id' => $user->organization_id, 'unit_type_id' => $pacType->id]);
    Sport::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)->get(route('members.import.template'));

    $binary = Excel::raw(new MemberImportTemplateExport($user->organization_id), Maatwebsite\Excel\Excel::XLSX);
    $path = tempnam(sys_get_temp_dir(), 'member-template-').'.xlsx';
    file_put_contents($path, $binary);

    $spreadsheet = IOFactory::load($path);
    $sheet = $spreadsheet->getSheetByName('Members');
    $reference = $spreadsheet->getSheetByName('Reference');

    // Enum dropdown (inline list).
    expect($sheet->getCell('D2')->getDataValidation()->getFormula1())->toBe('"M,F,O"');

    // The in-cell dropdown arrow must be visible (OOXML showDropDown is
    // inverted: "1" hides the arrow — PhpSpreadsheet models it as "show").
    expect($sheet->getCell('D2')->getDataValidation()->getShowDropDown())->toBeTrue()
        ->and($sheet->getCell('J2')->getDataValidation()->getShowDropDown())->toBeTrue()
        ->and($sheet->getCell('R2')->getDataValidation()->getShowDropDown())->toBeTrue();

    // Category dropdown shows friendly labels, not raw codes.
    expect($sheet->getCell('H2')->getDataValidation()->getFormula1())->toBe('"Ground Duty,Sports Quota"');

    // DB-backed dropdowns via named ranges.
    expect($sheet->getCell('J2')->getDataValidation()->getFormula1())->toBe('DistrictList')
        ->and($sheet->getCell('L2')->getDataValidation()->getFormula1())->toBe('UnitTypeList')
        ->and($sheet->getCell('R2')->getDataValidation()->getFormula1())->toBe('SportList')
        ->and($sheet->getCell('I2')->getDataValidation()->getFormula1())->toBe('TierList')
        ->and($sheet->getCell('F2')->getDataValidation()->getFormula1())->toBe('RankList')
        ->and($sheet->getCell('Q2')->getDataValidation()->getFormula1())->toBe('RankList')
        ->and($sheet->getCell('F2')->getDataValidation()->getShowDropDown())->toBeTrue()
        ->and($sheet->getCell('Q2')->getDataValidation()->getShowDropDown())->toBeTrue();

    // The Unit column (M) cascades off the Unit Type column (L) of the same
    // row via INDIRECT into a per-type named range instead of one flat list.
    expect($sheet->getCell('M2')->getDataValidation()->getFormula1())->toBe('INDIRECT("Units_"&$L2)')
        ->and($sheet->getCell('M3')->getDataValidation()->getFormula1())->toBe('INDIRECT("Units_"&$L3)')
        ->and($sheet->getCell('M2')->getDataValidation()->getShowDropDown())->toBeTrue();

    $districtRange = $spreadsheet->getNamedRange('DistrictList');
    expect($districtRange)->not->toBeNull()
        ->and($districtRange->getWorksheet()->getTitle())->toBe('Reference');

    $tierRange = $spreadsheet->getNamedRange('TierList');
    expect($tierRange)->not->toBeNull();

    $rankRange = $spreadsheet->getNamedRange('RankList');
    expect($rankRange)->not->toBeNull()
        ->and($rankRange->getWorksheet()->getTitle())->toBe('Reference');

    $unitTypeRange = $spreadsheet->getNamedRange('UnitTypeList');
    expect($unitTypeRange)->not->toBeNull()
        ->and($unitTypeRange->getWorksheet()->getTitle())->toBe('Reference');

    // Per-type cascading range exists for the seeded PAC unit's type.
    $pacRange = $spreadsheet->getNamedRange('Units_PAC');
    expect($pacRange)->not->toBeNull()
        ->and($pacRange->getWorksheet()->getTitle())->toBe('Reference');
    expect($reference->getCell('B3')->getValue())->toBe($unit->name);

    // Reference sheet lists the seeded district, unit type, and top-weight tier label.
    expect($reference->getCell('A3')->getValue())->toBe($district->name)
        ->and($reference->getCell('D3')->getValue())->toBe('International')
        ->and($reference->getCell('E3')->getValue())->toBe('आरक्षी / सिपाही')
        ->and($reference->getCell('F3')->getValue())->toBe('PAC');

    // Date columns carry a real Excel date format.
    expect($sheet->getStyle('E2')->getNumberFormat()->getFormatCode())->toBe('DD.MM.YYYY')
        ->and($sheet->getStyle('N2')->getNumberFormat()->getFormatCode())->toBe('DD.MM.YYYY')
        ->and($sheet->getStyle('T2')->getNumberFormat()->getFormatCode())->toBe('DD.MM.YYYY');
});

test('cascading unit ranges stay grouped by type even with multiple units per type', function () {
    $user = importUser('imports.run');
    $pacType = UnitType::where('code', 'PAC')->firstOrFail();
    $grpType = UnitType::where('code', 'GRP')->firstOrFail();

    // Interleave creation order so a naive sort would scatter GRP among PAC.
    $pacA = Unit::factory()->create(['organization_id' => $user->organization_id, 'unit_type_id' => $pacType->id, 'name' => 'PAC Alpha']);
    $grp = Unit::factory()->create(['organization_id' => $user->organization_id, 'unit_type_id' => $grpType->id, 'name' => 'GRP One']);
    $pacB = Unit::factory()->create(['organization_id' => $user->organization_id, 'unit_type_id' => $pacType->id, 'name' => 'PAC Bravo']);

    $binary = Excel::raw(new MemberImportTemplateExport($user->organization_id), Maatwebsite\Excel\Excel::XLSX);
    $path = tempnam(sys_get_temp_dir(), 'member-template-').'.xlsx';
    file_put_contents($path, $binary);

    $spreadsheet = IOFactory::load($path);
    $reference = $spreadsheet->getSheetByName('Reference');

    // PAC's two units must be contiguous, and GRP's range must not overlap them.
    expect($reference->getCell('B3')->getValue())->toBe($pacA->name)
        ->and($reference->getCell('B4')->getValue())->toBe($pacB->name)
        ->and($reference->getCell('B5')->getValue())->toBe($grp->name);

    expect($spreadsheet->getNamedRange('Units_PAC')->getValue())->toBe("'Reference'!\$B\$3:\$B\$4")
        ->and($spreadsheet->getNamedRange('Units_GRP')->getValue())->toBe("'Reference'!\$B\$5:\$B\$5");
});

// ---------------------------------------------------------------------------
// Upload validation
// ---------------------------------------------------------------------------

test('upload requires authentication, permission, and a spreadsheet file', function () {
    $this->post(route('members.import.store'))->assertRedirect(route('login'));

    $noPermission = importUser();
    $this->actingAs($noPermission)
        ->post(route('members.import.store'), ['file' => importFile([importRow()])])
        ->assertForbidden();

    $user = importUser('imports.run');
    $this->actingAs($user)
        ->post(route('members.import.store'), [
            'file' => UploadedFile::fake()->create('members.txt', 1, 'text/plain'),
        ])
        ->assertSessionHasErrors('file');
});

// ---------------------------------------------------------------------------
// Import behavior
// ---------------------------------------------------------------------------

test('valid rows are imported with generated codes and playable sport pivot', function () {
    $user = importUser('imports.run');
    $district = District::factory()->create();
    $unit = Unit::factory()->create(['organization_id' => $user->organization_id]);
    $sport = Sport::factory()->create(['organization_id' => $user->organization_id]);

    $rows = [
        importRow([
            'pno' => '210712827',
            'full_name' => 'मोहित राठोर',
            'father_name' => 'रमेश राठोर',
            'mobile' => '6397707210',
            'player_level' => 'NATIONAL',
            'home_district' => $district->name,
            'unit' => $unit->name,
            'sport' => $sport->name,
            'sport_event' => '48 kg Sanda',
            'blood_group' => 'B+',
        ]),
        importRow([
            'pno' => '210712828',
            'full_name' => 'Second Player',
            'gender' => 'F',
            'player_category' => 'SPORTS_QUOTA',
        ]),
    ];

    $response = $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile($rows),
    ]);

    $response->assertRedirect(route('members.index'));

    $members = Member::withoutGlobalScopes()->where('organization_id', $user->organization_id)->get();
    expect($members)->toHaveCount(2);

    $first = $members->firstWhere('pno', '210712827');
    expect($first)->not->toBeNull()
        ->and($first->member_code)->toMatch('/^UPP-\d{4}-\d{6}$/')
        ->and($first->full_name)->toBe('मोहित राठोर')
        ->and($first->player_level)->toBe('NATIONAL')
        ->and($first->home_district_id)->toBe($district->id)
        ->and($first->current_unit_id)->toBe($unit->id)
        ->and($first->current_status)->toBe('ACTIVE')
        ->and($first->source_refs['source'])->toBe('excel_import');

    expect($first->playableSports)->toHaveCount(1)
        ->and($first->playableSports->first()->id)->toBe($sport->id)
        ->and($first->playableSports->first()->pivot->sport_event)->toBe('48 kg Sanda');

    $second = $members->firstWhere('full_name', 'Second Player');
    expect($second->pno)->toBe('210712828')
        ->and($second->gender)->toBe('F');

    $record = Import::withoutGlobalScopes()->first();
    expect($record->status)->toBe(Import::STATUS_COMPLETED)
        ->and($record->error_log)->toBeNull();
});

test('re-importing adds a new sport and updates an existing one without removing any', function () {
    $user = importUser('imports.run');
    $sportA = Sport::factory()->create(['organization_id' => $user->organization_id]);
    $sportB = Sport::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile([importRow(['pno' => '210712827', 'sport' => $sportA->name, 'sport_event' => '48 kg Sanda'])]),
    ]);

    // Second import: same member, different sport — sport A must stay.
    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile([importRow(['pno' => '210712827', 'sport' => $sportB->name, 'sport_event' => '10 m Air Rifle'])]),
    ]);

    $member = Member::withoutGlobalScopes()->sole();
    $sports = $member->playableSports->keyBy('id');
    expect($sports)->toHaveCount(2)
        ->and($sports[$sportA->id]->pivot->sport_event)->toBe('48 kg Sanda')
        ->and($sports[$sportB->id]->pivot->sport_event)->toBe('10 m Air Rifle');

    // Third import: same member, sport A with a new event — updates in place.
    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile([importRow(['pno' => '210712827', 'sport' => $sportA->name, 'sport_event' => '52 kg Sanda'])]),
    ]);

    $sports = $member->fresh()->playableSports->keyBy('id');
    expect($sports)->toHaveCount(2)
        ->and($sports[$sportA->id]->pivot->sport_event)->toBe('52 kg Sanda');
});

test('real Excel dates in date-formatted cells are converted on import', function () {
    $user = importUser('imports.run');

    $row = importRow(['full_name' => 'Date Player', 'pno' => '210712827']);
    $row[MemberImportSchema::indexOf('dob')] = Date::dateTimeToExcel(new DateTime('1999-05-10'));
    $row[MemberImportSchema::indexOf('joining_date')] = Date::dateTimeToExcel(new DateTime('2021-12-15'));

    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile([$row]),
    ]);

    $member = Member::withoutGlobalScopes()->firstOrFail();
    expect($member->dob->toDateString())->toBe('1999-05-10')
        ->and($member->joining_date->toDateString())->toBe('2021-12-15');
});

test('a joining date with a short year is refused on import', function () {
    $user = importUser('imports.run');

    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile([importRow(['full_name' => 'Short Year', 'joining_date' => '09.06.21'])]),
    ]);

    expect(Member::withoutGlobalScopes()->count())->toBe(0);
});

test('rank and initial rank cells resolve master names, short names, and aliases to codes', function () {
    $user = importUser('imports.run');

    $rows = [
        // Alias picks the CONSTABLE code.
        importRow(['full_name' => 'Alias Rank', 'pno' => '210712821', 'rank' => 'सिपाही']),
        // Short name picks the CONSTABLE code.
        importRow(['full_name' => 'Short Rank', 'pno' => '210712822', 'rank' => 'Constable']),
        // Initial rank resolves through the same map.
        importRow(['full_name' => 'Initial Rank', 'pno' => '210712823', 'initial_rank' => 'Police Constable']),
    ];

    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile($rows),
    ]);

    $members = Member::withoutGlobalScopes()->where('organization_id', $user->organization_id)->get();
    expect($members->firstWhere('full_name', 'Alias Rank')->rank)->toBe('CONSTABLE')
        ->and($members->firstWhere('full_name', 'Short Rank')->rank)->toBe('CONSTABLE')
        ->and($members->firstWhere('full_name', 'Initial Rank')->initial_rank)->toBe('CONSTABLE');

    $record = Import::withoutGlobalScopes()->first();
    expect($record->status)->toBe(Import::STATUS_COMPLETED)
        ->and($record->error_log)->toBeNull();
});

test('custom rank text that matches no master rank is kept as-is without a row error', function () {
    $user = importUser('imports.run');

    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile([
            importRow(['full_name' => 'Custom Rank', 'pno' => '210712824', 'rank' => 'मंच अध्यक्ष']),
        ]),
    ]);

    $member = Member::withoutGlobalScopes()->firstOrFail();
    expect($member->rank)->toBe('मंच अध्यक्ष');

    $record = Import::withoutGlobalScopes()->first();
    expect($record->status)->toBe(Import::STATUS_COMPLETED)
        ->and($record->error_log)->toBeNull();
});

test('the template example row is never imported as a member', function () {
    $user = importUser('imports.run');

    $exampleRow = array_map(
        static fn (array $column): ?string => $column['example'],
        MemberImportSchema::columns(),
    );

    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile([$exampleRow, importRow(['full_name' => 'Real Player'])]),
    ]);

    $members = Member::withoutGlobalScopes()->where('organization_id', $user->organization_id)->get();
    expect($members)->toHaveCount(1)
        ->and($members->first()->full_name)->toBe('Real Player');
});

test('a data row matching the example values below row 2 is real data and gets imported', function () {
    $user = importUser('imports.run');

    // Row 2 is the untouched example row; row 3 repeats its values — that is
    // user data (e.g. only PNO/date columns filled) and must not be skipped.
    $exampleRow = array_map(
        static fn (array $column): ?string => $column['example'],
        MemberImportSchema::columns(),
    );

    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile([$exampleRow, $exampleRow]),
    ]);

    $members = Member::withoutGlobalScopes()->where('organization_id', $user->organization_id)->get();
    expect($members)->toHaveCount(1)
        ->and($members->first()->full_name)->toBe('मोहित राठोर');
});

test('an upload with no data rows completes with zero counts so the client can warn', function () {
    $user = importUser('imports.run');

    $exampleRow = array_map(
        static fn (array $column): ?string => $column['example'],
        MemberImportSchema::columns(),
    );

    $response = $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile([$exampleRow]),
    ]);

    $response->assertRedirect(route('members.index'));

    expect(session('inertia.flash_data.toast'))->toBe([
        'type' => 'info',
        'message' => __('Import queued. The members table will update automatically when it finishes.'),
    ])->and(session('inertia.flash_data.import_id'))->toBe(
        Import::withoutGlobalScopes()->firstOrFail()->id,
    );

    // Sync queue: the job has already run. Zero total counts is the signal the
    // frontend uses to flash the no-data warning on the broadcast event.
    $record = Import::withoutGlobalScopes()->firstOrFail();
    expect($record->status)->toBe(Import::STATUS_COMPLETED)
        ->and($record->rowErrors())->toBe([]);

    expect(Member::withoutGlobalScopes()->count())->toBe(0);
});

test('category dropdown labels resolve to codes on import', function () {
    $user = importUser('imports.run');

    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile([
            importRow(['full_name' => 'Label Player GD', 'player_category' => 'Ground Duty']),
            importRow(['full_name' => 'Label Player SQ', 'player_category' => 'Sports Quota', 'pno' => '210712827']),
            importRow(['full_name' => 'Code Player', 'player_category' => 'GD', 'pno' => '210712828']),
        ]),
    ]);

    $members = Member::withoutGlobalScopes()->where('organization_id', $user->organization_id)->get();
    expect($members)->toHaveCount(3)
        ->and($members->firstWhere('full_name', 'Label Player GD')->player_category)->toBe('GD')
        ->and($members->firstWhere('full_name', 'Label Player SQ')->player_category)->toBe('SPORTS_QUOTA')
        ->and($members->firstWhere('full_name', 'Code Player')->player_category)->toBe('GD');
});

test('singular sport quota and aliases resolve to sports quota on import', function () {
    $user = importUser('imports.run');

    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile([
            importRow(['full_name' => 'Singular Sport Quota', 'player_category' => 'Sport Quota', 'pno' => '210712831']),
            importRow(['full_name' => 'Lowercase sport quota', 'player_category' => 'sport quota', 'pno' => '210712832']),
            importRow(['full_name' => 'Snake case sport quota', 'player_category' => 'sport_quota', 'pno' => '210712833']),
            importRow(['full_name' => 'Legacy skilled', 'player_category' => 'SKILLED', 'pno' => '210712834']),
            importRow(['full_name' => 'Hindi khel quota', 'player_category' => 'खेल कोटा', 'pno' => '210712835']),
            importRow(['full_name' => 'Hindi kushal khiladi', 'player_category' => 'कुशल खिलाड़ी', 'pno' => '210712836']),
        ]),
    ]);

    $members = Member::withoutGlobalScopes()->where('organization_id', $user->organization_id)->get();
    expect($members)->toHaveCount(6);

    foreach ($members as $member) {
        expect($member->player_category)->toBe('SPORTS_QUOTA');
    }
});

test('re-importing an existing gd member with sport quota updates category to sports quota', function () {
    $user = importUser('imports.run');

    // First import member with GD
    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile([
            importRow(['full_name' => 'Athlete GD', 'player_category' => 'Ground Duty', 'pno' => '210712899']),
        ]),
    ]);

    $member = Member::withoutGlobalScopes()->where('organization_id', $user->organization_id)->where('pno', '210712899')->firstOrFail();
    expect($member->player_category)->toBe('GD');

    // Re-import with singular 'Sport Quota'
    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile([
            importRow(['full_name' => 'Athlete GD', 'player_category' => 'Sport Quota', 'pno' => '210712899']),
        ]),
    ]);

    $member->refresh();
    expect($member->player_category)->toBe('SPORTS_QUOTA');
});

test('level dropdown labels resolve to tournament tier codes on import', function () {
    $user = importUser('imports.run');

    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile([
            importRow(['full_name' => 'Label Level Player', 'player_level' => 'National']),
            importRow(['full_name' => 'Code Level Player', 'player_level' => 'NATIONAL', 'pno' => '210712827']),
        ]),
    ]);

    $members = Member::withoutGlobalScopes()->where('organization_id', $user->organization_id)->get();
    expect($members)->toHaveCount(2)
        ->and($members->firstWhere('full_name', 'Label Level Player')->player_level)->toBe('NATIONAL')
        ->and($members->firstWhere('full_name', 'Code Level Player')->player_level)->toBe('NATIONAL');
});

test('an unknown level is rejected', function () {
    $user = importUser('imports.run');

    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile([
            importRow(['full_name' => 'Bad Level Player', 'player_level' => 'Galactic']),
        ]),
    ]);

    expect(Member::withoutGlobalScopes()->count())->toBe(0);

    $record = Import::withoutGlobalScopes()->firstOrFail();
    expect($record->rowErrors())->toHaveCount(1)
        ->and($record->rowErrors()[0]['errors'][0])->toContain('NATIONAL');
});

test('state and other tier levels import cleanly', function () {
    $user = importUser('imports.run');

    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile([
            importRow(['full_name' => 'State Level Player', 'player_level' => 'STATE', 'pno' => '210712827']),
            importRow(['full_name' => 'Other Level Player', 'player_level' => 'Other', 'pno' => '210712828']),
        ]),
    ]);

    $members = Member::withoutGlobalScopes()->where('organization_id', $user->organization_id)->get();
    expect($members)->toHaveCount(2)
        ->and($members->firstWhere('full_name', 'State Level Player')->player_level)->toBe('STATE')
        ->and($members->firstWhere('full_name', 'Other Level Player')->player_level)->toBe('OTHER');
});

test('re-uploading the same PNO updates the member instead of duplicating', function () {
    $user = importUser('imports.run');

    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile([importRow(['pno' => '210712827', 'full_name' => 'मोहित राठोर'])]),
    ]);

    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile([importRow(['pno' => '210712827', 'full_name' => 'मोहित राठोर', 'father_name' => 'रमेश राठोर', 'mobile' => '6397707210'])]),
    ]);

    $members = Member::withoutGlobalScopes()->where('organization_id', $user->organization_id)->get();
    expect($members)->toHaveCount(1)
        ->and($members->first()->father_name)->toBe('रमेश राठोर')
        ->and($members->first()->mobile)->toBe('6397707210');
});

test('a PNO belonging to a coach is rejected', function () {
    $user = importUser('imports.run');

    DB::table('coaches')->insert([
        'organization_id' => $user->organization_id,
        'pno' => '210712827',
        'full_name' => 'Coach One',
        'created_at' => now(),
        'updated_at' => now(),
    ]);

    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile([importRow(['pno' => '210712827'])]),
    ]);

    expect(Member::withoutGlobalScopes()->count())->toBe(0);

    $record = Import::withoutGlobalScopes()->first();
    expect($record->rowErrors())->toHaveCount(1)
        ->and($record->rowErrors()[0]['errors'][0])->toContain('210712827');
});

test('a row without a PNO is rejected', function () {
    $user = importUser('imports.run');

    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile([importRow(['pno' => null])]),
    ]);

    expect(Member::withoutGlobalScopes()->count())->toBe(0);

    $record = Import::withoutGlobalScopes()->firstOrFail();
    expect($record->rowErrors())->toHaveCount(1)
        ->and($record->rowErrors()[0]['errors'][0])->toContain('पीएनओ आवश्यक');
});

test('an empty blood group imports without a row error', function () {
    $user = importUser('imports.run');

    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile([importRow(['blood_group' => null])]),
    ]);

    $member = Member::withoutGlobalScopes()->sole();
    expect($member->blood_group)->toBeNull();

    $record = Import::withoutGlobalScopes()->firstOrFail();
    expect($record->rowErrors())->toBeEmpty();
});

test('hyphenated and lowercase blood groups import cleanly', function () {
    $user = importUser('imports.run');

    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile([
            importRow(['full_name' => 'O Negative Player', 'blood_group' => 'O-']),
            importRow(['full_name' => 'AB Negative Player', 'blood_group' => 'ab-']),
        ]),
    ]);

    $members = Member::withoutGlobalScopes()->where('organization_id', $user->organization_id)->get();
    expect($members)->toHaveCount(2)
        ->and($members->firstWhere('full_name', 'O Negative Player')->blood_group)->toBe('O-')
        ->and($members->firstWhere('full_name', 'AB Negative Player')->blood_group)->toBe('AB-');

    $record = Import::withoutGlobalScopes()->firstOrFail();
    expect($record->rowErrors())->toBeEmpty();
});

test('re-importing a member leaves their current status untouched', function () {
    $user = importUser('imports.run');

    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile([importRow(['pno' => '210712827', 'full_name' => 'Status Player'])]),
    ]);

    $member = Member::withoutGlobalScopes()->sole();
    $member->forceFill(['current_status' => 'RESIGNED'])->saveQuietly();

    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile([importRow(['pno' => '210712827', 'full_name' => 'Status Player', 'father_name' => 'Updated Father'])]),
    ]);

    $fresh = $member->fresh();
    expect($fresh->current_status)->toBe('RESIGNED')
        ->and($fresh->father_name)->toBe('Updated Father');
});

test('invalid rows fail while valid rows in the same file are imported', function () {
    $user = importUser('imports.run');

    $rows = [
        importRow(['full_name' => null]),                                    // missing name
        importRow(['full_name' => 'Bad Gender', 'gender' => 'X']),           // bad enum
        importRow(['full_name' => 'Bad District', 'home_district' => 'अटलांटिस']), // unresolvable
        importRow(['full_name' => 'Bad Mobile', 'mobile' => '12345']),       // short mobile
        importRow(['full_name' => 'Good Player', 'pno' => '210712827']),
    ];

    $response = $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile($rows),
    ]);

    $response->assertRedirect(route('members.index'));

    $members = Member::withoutGlobalScopes()->where('organization_id', $user->organization_id)->get();
    expect($members)->toHaveCount(1)
        ->and($members->first()->full_name)->toBe('Good Player');

    $record = Import::withoutGlobalScopes()->first();
    expect($record->status)->toBe(Import::STATUS_COMPLETED)
        ->and($record->rowErrors())->toHaveCount(4);

    // Error report is downloadable and mentions the failing rows.
    $report = $this->actingAs($user)->get(route('imports.errors', $record));
    $report->assertOk();
    expect($report->headers->get('content-disposition'))->toContain('athlete-import-errors-');
});

test('a file that does not match the template is rejected entirely', function () {
    $user = importUser('imports.run');

    $response = $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile([['x', 'y']], header: ['Name', 'Whatever']),
    ]);

    $response->assertRedirect(route('members.index'));
    expect(Member::withoutGlobalScopes()->count())->toBe(0);

    $record = Import::withoutGlobalScopes()->first();
    expect($record->status)->toBe(Import::STATUS_FAILED);
});

test('header comparison tolerates extra trailing columns and nfd unicode', function () {
    $user = importUser('imports.run');

    // A stray note column beyond the template's last column must not matter.
    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile(
            [array_merge(importRow(['full_name' => 'Extra Column Player']), ['client note'])],
            header: array_merge(MemberImportSchema::headings(), ['scribble']),
        ),
    ]);

    expect(Member::withoutGlobalScopes()->where('full_name', 'Extra Column Player')->exists())->toBeTrue();

    // Devanagari headers re-saved in NFD (decomposed) form must still match.
    $nfdHeader = array_map(
        static fn (string $heading): string => Normalizer::normalize($heading, Normalizer::FORM_D) ?: $heading,
        MemberImportSchema::headings(),
    );

    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile([importRow(['full_name' => 'NFD Player'])], header: $nfdHeader),
    ]);

    expect(Member::withoutGlobalScopes()->where('full_name', 'NFD Player')->exists())->toBeTrue();
});

test('a csv saved from excel with a utf-8 bom imports fine', function () {
    $user = importUser('imports.run');

    $row = importRow(['full_name' => 'CSV Player', 'pno' => '210712827']);
    $csv = "\xEF\xBB\xBF".implode(',', MemberImportSchema::headings())."\n".implode(',', array_map(
        static fn (?string $value): string => $value ?? '',
        $row,
    ))."\n";

    $path = tempnam(sys_get_temp_dir(), 'member-import-').'.csv';
    file_put_contents($path, $csv);

    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => new UploadedFile($path, 'members.csv', 'text/csv', null, true),
    ]);

    $member = Member::withoutGlobalScopes()->where('full_name', 'CSV Player')->first();
    expect($member)->not->toBeNull()
        ->and($member->pno)->toBe('210712827');
});

test('sheets added ahead of the members sheet are ignored', function () {
    $user = importUser('imports.run');

    $spreadsheet = new Spreadsheet;
    $spreadsheet->getActiveSheet()->setTitle('Export Summary');
    $spreadsheet->getActiveSheet()->setCellValue('A1', 'junk summary');

    $membersSheet = $spreadsheet->createSheet();
    $membersSheet->setTitle('Members');
    $membersSheet->fromArray(MemberImportSchema::headings(), null, 'A1');
    $membersSheet->fromArray(importRow(['full_name' => 'Sheet Order Player']), null, 'A2');

    $path = tempnam(sys_get_temp_dir(), 'member-import-').'.xlsx';
    (new Xlsx($spreadsheet))->save($path);

    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => new UploadedFile($path, 'members.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', null, true),
    ]);

    expect(Member::withoutGlobalScopes()->where('full_name', 'Sheet Order Player')->exists())->toBeTrue();
});

test('error report is tenanted and requires permission', function () {
    $user = importUser('imports.run');
    $otherUser = importUser('imports.run');

    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile([importRow(['full_name' => null])]),
    ]);

    $record = Import::withoutGlobalScopes()->firstOrFail();

    $this->actingAs($otherUser)->get(route('imports.errors', $record))->assertNotFound();

    $noPermission = User::factory()->create(['organization_id' => $user->organization_id]);
    $this->actingAs($noPermission)->get(route('imports.errors', $record))->assertForbidden();
});

test('template headings carry the initial rank column instead of appointment', function () {
    $headings = MemberImportSchema::headings();
    $keys = array_map(static fn (array $column): string => $column['key'], MemberImportSchema::columns());

    expect(implode('|', $headings))->toContain('Initial Rank')
        ->and(implode('|', $headings))->not->toContain('Appointment')
        ->and(implode('|', $headings))->not->toContain('Recruitment')
        ->and($keys)->toContain('initial_rank')
        ->and($keys)->not->toContain('designation')
        ->and($keys)->not->toContain('appointment')
        ->and($keys)->not->toContain('recruitment_type')
        ->and($keys)->toContain('home_address')
        ->and($keys)->not->toContain('other_notes');
});

test('initial rank is imported onto the member', function () {
    $user = importUser('imports.run');

    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile([
            importRow([
                'full_name' => 'Ranked Player',
                'pno' => '210712827',
                'initial_rank' => 'हवलदार',
            ]),
        ]),
    ]);

    $member = Member::withoutGlobalScopes()->firstOrFail();
    expect($member->initial_rank)->toBe('हवलदार');
});

test('home address is imported onto the member', function () {
    $user = importUser('imports.run');

    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile([
            importRow([
                'full_name' => 'Addressed Player',
                'pno' => '210712827',
                'home_address' => '123, सरदार पटेल मार्ग, लखनऊ',
            ]),
        ]),
    ]);

    $member = Member::withoutGlobalScopes()->firstOrFail();
    expect($member->home_address)->toBe('123, सरदार पटेल मार्ग, लखनऊ');
});

test('a row with both unit and posting district is rejected', function () {
    $user = importUser('imports.run');
    $district = District::factory()->create();
    $unit = Unit::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile([
            importRow([
                'full_name' => 'Both Postings',
                'pno' => '210712827',
                'unit' => $unit->name,
                'posting_district' => $district->name,
            ]),
        ]),
    ]);

    expect(Member::withoutGlobalScopes()->count())->toBe(0);

    $record = Import::withoutGlobalScopes()->firstOrFail();
    expect($record->rowErrors())->toHaveCount(1)
        ->and($record->rowErrors()[0]['errors'])->toBe([
            __('Posting district and unit cannot both be filled — a member is posted at a unit or a district, not both.'),
        ]);
});

test('template download supports type=extended query param', function () {
    $user = importUser('imports.run');

    $response = $this->actingAs($user)->get(route('members.import.template', ['type' => 'extended']));

    $response->assertOk();
    expect($response->headers->get('content-disposition'))->toContain('athlete-import-template-extended-'.now()->format('Y-m-d').'.xlsx');
});

test('extended template imports other_home_district successfully', function () {
    $user = importUser('imports.run');

    $rows = [
        importRow([
            'full_name' => 'Out of State Athlete',
            'pno' => '210712827',
            'home_district' => null,
            'other_home_district' => 'रोहतक, हरियाणा',
        ], MemberImportSchema::TEMPLATE_TYPE_EXTENDED),
    ];

    $response = $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile($rows),
    ]);

    $response->assertRedirect(route('members.index'));

    $member = Member::withoutGlobalScopes()->where('pno', '210712827')->firstOrFail();
    expect($member->home_district_id)->toBeNull()
        ->and($member->other_home_district)->toBe('रोहतक, हरियाणा')
        ->and($member->resolved_home_district)->toBe('रोहतक, हरियाणा');
});

test('extended template update switches between master district and other_home_district', function () {
    $user = importUser('imports.run');
    $district = District::factory()->create(['name' => 'लखनऊ']);

    $member = Member::factory()->create([
        'organization_id' => $user->organization_id,
        'pno' => '210712827',
        'home_district_id' => $district->id,
        'other_home_district' => null,
    ]);

    // Update via extended template setting other_home_district
    $rows = [
        importRow([
            'full_name' => $member->full_name,
            'pno' => '210712827',
            'home_district' => null,
            'other_home_district' => 'अंबाला, पंजाब',
        ], MemberImportSchema::TEMPLATE_TYPE_EXTENDED),
    ];

    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile($rows),
    ]);

    $member->refresh();
    expect($member->home_district_id)->toBeNull()
        ->and($member->other_home_district)->toBe('अंबाला, पंजाब')
        ->and($member->resolved_home_district)->toBe('अंबाला, पंजाब');

    // Update back to master district
    $rows2 = [
        importRow([
            'full_name' => $member->full_name,
            'pno' => '210712827',
            'home_district' => $district->name,
            'other_home_district' => null,
        ], MemberImportSchema::TEMPLATE_TYPE_EXTENDED),
    ];

    $this->actingAs($user)->post(route('members.import.store'), [
        'file' => importFile($rows2),
    ]);

    $member->refresh();
    expect($member->home_district_id)->toBe($district->id)
        ->and($member->other_home_district)->toBeNull()
        ->and($member->resolved_home_district)->toBe($district->name);
});
