<?php

declare(strict_types=1);

namespace App\Actions\ExternalCoaches;

use App\Models\ExternalCoach;
use App\Models\User;
use App\Services\FileCompressor;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class SaveExternalCoach
{
    public function __construct(
        private readonly FileCompressor $compressor,
    ) {}

    private const EXTRA_KEYS = ['photo', 'remove_photo', 'sport_ids', 'training_venue_ids', 'status_reason'];

    /**
     * Create (when $externalCoach is null) or update an external coach together with
     * status history, photo, sports and training venues.
     *
     * @param  array<string, mixed>  $validated
     */
    public function __invoke(?ExternalCoach $externalCoach, array $validated, User $user): ExternalCoach
    {
        return DB::transaction(function () use ($externalCoach, $validated, $user): ExternalCoach {
            $attributes = Arr::except($validated, self::EXTRA_KEYS);
            $previousStatus = $externalCoach?->status;

            if ($externalCoach === null) {
                $externalCoach = ExternalCoach::create([
                    ...$attributes,
                    'organization_id' => (int) $user->organization_id,
                    'created_by' => $user->id,
                    'updated_by' => $user->id,
                ]);
            } else {
                if (($attributes['password'] ?? null) === null) {
                    unset($attributes['password']);
                }

                $externalCoach->update([...$attributes, 'updated_by' => $user->id]);
            }

            if ($previousStatus !== $externalCoach->status) {
                $externalCoach->statusHistory()->create([
                    'status' => $externalCoach->status,
                    'reason' => $validated['status_reason'] ?? null,
                    'recorded_by' => $user->id,
                    'recorded_at' => now(),
                ]);
            }

            $externalCoach->sports()->sync($validated['sport_ids'] ?? []);
            $externalCoach->trainingVenues()->sync($validated['training_venue_ids'] ?? []);

            if (isset($validated['photo']) || ($validated['remove_photo'] ?? false)) {
                $this->replacePhoto($externalCoach, $validated['photo'] ?? null);
            }

            return $externalCoach;
        });
    }

    /** Without a new photo, the saved one is only removed. */
    public function replacePhoto(ExternalCoach $externalCoach, ?UploadedFile $photo): void
    {
        if ($externalCoach->photo_path !== null) {
            Storage::disk('public')->delete($externalCoach->photo_path);
        }

        $path = $photo?->store("external-coach-photos/{$externalCoach->organization_id}", 'public');

        if ($path !== null) {
            $this->compressor->compressInPlace('public', $path);
        }

        $externalCoach->update(['photo_path' => $path]);
    }
}
