<?php

use App\Jobs\GenerateMedalsReportExportJob;
use App\Models\ReportExport;
use App\Models\User;
use App\Services\Reports\MedalsReportOutput;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;
use PhpOffice\PhpSpreadsheet\IOFactory;

it('allows an authorized user to create a medals export', function (): void {
    Queue::fake();

    $user = rcUser('reports.view');

    $response = $this->actingAs($user)->post(route('reports.medals.exports.store'), [
        'format' => 'pdf',
        'sections' => ['tally', 'detail'],
        'orientation' => 'landscape',
        'group_by' => 'team',
        'columns' => ['tier', 'GOLD'],
    ]);

    $response->assertAccepted()
        ->assertJsonPath('status', ReportExport::STATUS_PENDING)
        ->assertJsonPath('format', 'pdf');

    $export = ReportExport::query()->firstOrFail();

    expect($export->organization_id)->toBe($user->organization_id)
        ->and($export->user_id)->toBe($user->id)
        ->and($export->report_type)->toBe('medals')
        ->and($export->options['sections'])->toBe(['tally', 'detail'])
        ->and($export->options['columns'])->toBe(['tier', 'GOLD'])
        ->and($export->filters['group_by'])->toBe('team');

    Queue::assertPushed(GenerateMedalsReportExportJob::class);
});

it('blocks users without report permission from creating medals exports', function (): void {
    Queue::fake();

    $this->actingAs(rcUser())->post(route('reports.medals.exports.store'), [
        'format' => 'xlsx',
        'sections' => ['detail'],
    ])->assertForbidden();

    Queue::assertNothingPushed();
});

it('keeps medals exports scoped to their owner and organization', function (): void {
    $owner = rcUser('reports.view');
    $otherUser = User::factory()->create(['organization_id' => $owner->organization_id]);
    $viewer = rcUser('reports.view');

    $export = ReportExport::factory()->create([
        'organization_id' => $owner->organization_id,
        'user_id' => $otherUser->id,
        'report_type' => 'medals',
    ]);

    $this->actingAs($owner)
        ->get(route('reports.medals.exports.show', $export))
        ->assertNotFound();

    $this->actingAs($viewer)
        ->get(route('reports.medals.exports.show', $export))
        ->assertNotFound();
});

it('downloads a completed medals export from private storage', function (): void {
    Storage::fake('local');

    $user = rcUser('reports.view');
    $path = 'exports/medals/report.pdf';
    Storage::disk('local')->put($path, 'pdf bytes');

    $export = ReportExport::factory()->create([
        'organization_id' => $user->organization_id,
        'user_id' => $user->id,
        'report_type' => 'medals',
        'format' => 'pdf',
        'status' => ReportExport::STATUS_COMPLETED,
        'file_path' => $path,
        'file_name' => 'medal-report.pdf',
    ]);

    $this->actingAs($user)
        ->get(route('reports.medals.exports.download', $export))
        ->assertOk()
        ->assertDownload('medal-report.pdf');
});

it('generates a private pdf medals export file', function (): void {
    Storage::fake('local');

    $user = rcUser('reports.view');
    $export = ReportExport::factory()->create([
        'organization_id' => $user->organization_id,
        'user_id' => $user->id,
        'report_type' => 'medals',
        'format' => 'pdf',
        'status' => ReportExport::STATUS_PENDING,
        'filters' => [],
        'options' => [
            'sections' => ['detail'],
            'orientation' => 'landscape',
        ],
    ]);

    app()->call([new GenerateMedalsReportExportJob($export->id), 'handle']);

    $export->refresh();

    expect($export->status)->toBe(ReportExport::STATUS_COMPLETED)
        ->and($export->file_path)->toEndWith('.pdf');

    Storage::disk('local')->assertExists($export->file_path);
});

it('generates a private excel medals export file', function (): void {
    Storage::fake('local');

    $user = rcUser('reports.view');
    $export = ReportExport::factory()->create([
        'organization_id' => $user->organization_id,
        'user_id' => $user->id,
        'report_type' => 'medals',
        'format' => 'xlsx',
        'status' => ReportExport::STATUS_PENDING,
        'filters' => [],
        'options' => [
            'sections' => ['tally'],
            'orientation' => 'landscape',
        ],
    ]);

    app()->call([new GenerateMedalsReportExportJob($export->id), 'handle']);

    $export->refresh();

    expect($export->status)->toBe(ReportExport::STATUS_COMPLETED)
        ->and($export->file_path)->toEndWith('.xlsx');

    Storage::disk('local')->assertExists($export->file_path);
});

it('records failed medals export errors', function (): void {
    $user = rcUser('reports.view');
    $export = ReportExport::factory()->create([
        'organization_id' => $user->organization_id,
        'user_id' => $user->id,
        'report_type' => 'medals',
        'status' => ReportExport::STATUS_PROCESSING,
    ]);

    (new GenerateMedalsReportExportJob($export->id))->failed(new RuntimeException('Export renderer failed.'));

    $export->refresh();

    expect($export->status)->toBe(ReportExport::STATUS_FAILED)
        ->and($export->error_message)->toBe('Export renderer failed.');
});

it('writes both sections in the language of the user, with the chosen columns', function (): void {
    Storage::fake('local');

    $user = rcUser('reports.view');
    $user->update(['locale' => 'hi']);
    $export = ReportExport::factory()->create([
        'organization_id' => $user->organization_id,
        'user_id' => $user->id,
        'report_type' => 'medals',
        'format' => 'xlsx',
        'status' => ReportExport::STATUS_PENDING,
        'filters' => ['medal_types' => ['GOLD']],
        'options' => [
            'sections' => ['tally', 'detail'],
            'orientation' => 'landscape',
            'columns' => ['tier', 'GOLD'],
        ],
    ]);

    app()->call([new GenerateMedalsReportExportJob($export->id), 'handle']);

    $export->refresh();
    $spreadsheet = IOFactory::load(Storage::disk('local')->path($export->file_path));

    expect($export->status)->toBe(ReportExport::STATUS_COMPLETED)
        ->and($spreadsheet->getSheetCount())->toBe(2)
        ->and($spreadsheet->getSheetNames())->toBe(['पदक तालिका', 'पदक विवरण'])
        ->and($spreadsheet->getSheet(0)->getCell('A3')->getValue())->toStartWith('पदक: स्वर्ण')
        ->and($spreadsheet->getSheet(0)->rangeToArray('A4:C4')[0])->toBe(['क्र. सं.', 'स्तर', 'स्वर्ण'])
        ->and($spreadsheet->getSheet(1)->getCell('B4')->getValue())->toBe('पदक')
        ->and(app()->getLocale())->toBe('en');
});

it('writes the pdf in the language of the user', function (): void {
    $sections = collect(['tally', 'detail'])->map(function (string $section): array {
        $output = app(MedalsReportOutput::class);
        $table = $output->table($section, 1, []);

        return ['title' => __(MedalsReportOutput::SECTIONS[$section]), 'table' => $table, 'columns' => $output->chosenColumns($table, ['medal', 'GOLD'])];
    });

    app()->setLocale('hi');
    $view = $this->view('reports.medals.export-pdf', [
        'orientation' => 'landscape',
        'infoLines' => ['प्रिंट किया गया: आज'],
        'sections' => [['title' => __('Medal Tally')] + $sections[0], ['title' => __('Medal Details')] + $sections[1]],
        'fontDataUri' => null,
        'logoDataUri' => null,
    ]);

    $view->assertSee('पदक तालिका')->assertSee('पदक विवरण')->assertSee('क्र. सं.')->assertSee('कोई डेटा नहीं')->assertDontSee('Medal Tally');
});
