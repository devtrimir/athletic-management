<?php

declare(strict_types=1);

namespace App\Support;

use App\Models\CoachPromotion;
use App\Models\InchargePromotion;
use App\Models\MemberPromotion;
use Closure;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\ResponseHeaderBag;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Throwable;

/**
 * Saves, sends and deletes the private document of a record with document_* columns.
 */
class PrivateDocument
{
    /**
     * The record is saved in one transaction. When that fails the new file is removed, and
     * the replaced file is deleted only after the record is safely saved.
     *
     * @param  Closure(array<string, mixed>): void  $saveRecord  receives the document columns, empty without a file
     */
    public function saveWith(?UploadedFile $file, string $folder, Closure $saveRecord, ?string $replacedPath = null): void
    {
        $columns = $file === null ? [] : $this->store($file, $folder);

        try {
            DB::transaction(fn () => $saveRecord($columns));
        } catch (Throwable $exception) {
            if ($columns !== []) {
                Storage::disk('local')->delete($columns['document_path']);
            }

            throw $exception;
        }

        if ($columns !== [] && $replacedPath !== null) {
            Storage::disk('local')->delete($replacedPath);
        }
    }

    public function download(CoachPromotion|InchargePromotion|MemberPromotion $record): StreamedResponse
    {
        $this->abortWithoutFile($record);

        return Storage::disk('local')->download($record->document_path, $record->document_original_name);
    }

    public function preview(CoachPromotion|InchargePromotion|MemberPromotion $record): BinaryFileResponse
    {
        $this->abortWithoutFile($record);

        $response = response()->file(
            Storage::disk('local')->path($record->document_path),
            array_filter(['Content-Type' => $record->document_mime_type]),
        );

        $response->setContentDisposition(
            ResponseHeaderBag::DISPOSITION_INLINE,
            $record->document_original_name ?? 'document',
        );

        return $response;
    }

    public function delete(CoachPromotion|InchargePromotion|MemberPromotion $record): void
    {
        if ($record->document_path !== null) {
            Storage::disk('local')->delete($record->document_path);
        }
    }

    private function abortWithoutFile(CoachPromotion|InchargePromotion|MemberPromotion $record): void
    {
        abort_if($record->document_path === null, 404);
        abort_unless(Storage::disk('local')->exists($record->document_path), 404);
    }

    /** @return array<string, mixed> */
    private function store(UploadedFile $file, string $folder): array
    {
        $path = $file->store($folder, 'local');

        if ($path === false) {
            throw ValidationException::withMessages([
                'document' => __('The file could not be saved. Please try again.'),
            ]);
        }

        return [
            'document_path' => $path,
            'document_original_name' => $file->getClientOriginalName(),
            'document_mime_type' => $file->getMimeType(),
            'document_size_bytes' => $file->getSize(),
        ];
    }
}
