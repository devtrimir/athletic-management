<?php

declare(strict_types=1);

namespace App\Actions\ExternalCoaches;

use App\Jobs\CompressExternalCoachDocument;
use App\Models\ExternalCoach;
use App\Models\User;
use App\Services\AuditLogger;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;

class SaveExternalCoachDocuments
{
    public function __construct(private readonly AuditLogger $audit) {}

    /**
     * @param  array<int, array{type: string, file: UploadedFile}>  $documents
     */
    public function __invoke(ExternalCoach $externalCoach, array $documents, User $user): void
    {
        DB::transaction(function () use ($externalCoach, $documents, $user): void {
            foreach ($documents as $document) {
                $file = $document['file'];

                $stored = $externalCoach->documents()->create([
                    'type' => $document['type'],
                    'path' => $file->store("external-coach-documents/{$externalCoach->id}", 'local'),
                    'original_name' => $file->getClientOriginalName(),
                    'mime_type' => (string) $file->getMimeType(),
                    'size_bytes' => $file->getSize(),
                    'uploaded_by' => $user->id,
                ]);

                $this->audit->log('document_uploaded', $externalCoach, [
                    'document_id' => $stored->id,
                    'type' => $stored->type,
                    'original_name' => $stored->original_name,
                ]);

                CompressExternalCoachDocument::dispatch($stored)->afterCommit();
            }
        });
    }
}
