<?php

declare(strict_types=1);

namespace App\Jobs;

use App\Models\ReportExport;
use App\Services\Reports\MedalsReportOutput;
use App\Support\Reports\FilterSummary;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Traits\Localizable;
use Maatwebsite\Excel\Facades\Excel;
use Spatie\Browsershot\Browsershot;
use Throwable;

/** Writes the PDF or Excel file of a medals report that is too long to print from the browser. */
class GenerateMedalsReportExportJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Localizable, Queueable, SerializesModels;

    public int $timeout = 300;

    public function __construct(public readonly int $exportId) {}

    public function handle(MedalsReportOutput $output): void
    {
        $export = ReportExport::query()->findOrFail($this->exportId);
        $export->update([
            'status' => ReportExport::STATUS_PROCESSING,
            'started_at' => now(),
            'error_message' => null,
        ]);

        $path = sprintf('exports/medals/%s-%s.%s', $export->id, now()->format('YmdHis'), $export->format);

        // A queue worker does not know the language of the user who asked for the file.
        $this->withLocale($export->user->locale, fn () => $export->format === 'xlsx'
            ? $this->storeExcel($export, $output, $path)
            : $this->storePdf($export, $output, $path));

        $export->update([
            'status' => ReportExport::STATUS_COMPLETED,
            'file_path' => $path,
            'file_name' => sprintf('medal-report-%s.%s', now()->format('Ymd-His'), $export->format),
            'completed_at' => now(),
        ]);
    }

    public function failed(Throwable $exception): void
    {
        ReportExport::query()
            ->whereKey($this->exportId)
            ->update([
                'status' => ReportExport::STATUS_FAILED,
                'error_message' => mb_substr($exception->getMessage(), 0, 2000),
                'completed_at' => now(),
            ]);
    }

    private function storeExcel(ReportExport $export, MedalsReportOutput $output, string $path): void
    {
        $workbook = $output->workbook(
            (int) $export->organization_id,
            $export->filters ?? [],
            $this->sections($export),
            $export->options['columns'] ?? [],
        );

        Excel::store($workbook, $path, 'local');
    }

    private function storePdf(ReportExport $export, MedalsReportOutput $output, string $path): void
    {
        $orientation = ($export->options['orientation'] ?? 'landscape') === 'portrait' ? 'portrait' : 'landscape';

        Storage::disk('local')->makeDirectory(dirname($path));

        $browser = Browsershot::html($this->pdfHtml($export, $output, $orientation))
            ->format('A4')
            ->landscape($orientation === 'landscape')
            ->margins(8, 8, 8, 8)
            ->showBackground()
            ->waitUntilNetworkIdle()
            ->noSandbox();

        if ($chromePath = $this->chromePath()) {
            $browser->setChromePath($chromePath);
        }

        $browser->save(Storage::disk('local')->path($path));
    }

    private function pdfHtml(ReportExport $export, MedalsReportOutput $output, string $orientation): string
    {
        $orgId = (int) $export->organization_id;
        $filters = $export->filters ?? [];
        $sections = [];

        foreach ($this->sections($export) as $section) {
            $table = $output->table($section, $orgId, $filters);
            $sections[] = [
                'title' => __(MedalsReportOutput::SECTIONS[$section]),
                'table' => $table,
                'columns' => $output->chosenColumns($table, $export->options['columns'] ?? []),
            ];
        }

        return view('reports.medals.export-pdf', [
            'orientation' => $orientation,
            'infoLines' => [__('Printed').': '.FilterSummary::printedAt(), ...$output->filterLines($orgId, $filters)],
            'sections' => $sections,
            'fontDataUri' => $this->dataUri(resource_path('fonts/notosansdevanagari-devanagari.woff2'), 'font/woff2'),
            'logoDataUri' => $this->dataUri(public_path('logo.jpg'), 'image/jpeg'),
        ])->render();
    }

    /** @return list<string> */
    private function sections(ReportExport $export): array
    {
        $sections = array_intersect(array_keys(MedalsReportOutput::SECTIONS), $export->options['sections'] ?? []);

        return $sections === [] ? ['detail'] : array_values($sections);
    }

    private function dataUri(string $path, string $mime): ?string
    {
        if (! is_file($path)) {
            return null;
        }

        return sprintf('data:%s;base64,%s', $mime, base64_encode((string) file_get_contents($path)));
    }

    private function chromePath(): ?string
    {
        $paths = [
            '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
            '/Applications/Chromium.app/Contents/MacOS/Chromium',
            '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
        ];

        foreach ($paths as $path) {
            if (is_executable($path)) {
                return $path;
            }
        }

        return null;
    }
}
