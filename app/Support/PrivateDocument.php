<?php

declare(strict_types=1);

namespace App\Support;

use Closure;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Throwable;

/**
 * Saves an uploaded private document together with its record.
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
