<?php

declare(strict_types=1);

namespace App\Support;

use App\Http\Resources\MediaFileResource;
use App\Models\Coach;
use App\Models\Incharge;
use App\Models\MediaFile;
use App\Models\Member;
use App\Models\Participation;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Collection;

/**
 * Every photo of a member, coach or team prabhari: the ones uploaded straight to the person,
 * grouped by tag, and for a member also the ones from their participations, grouped by
 * tournament and event.
 */
class MediaLibrary
{
    /**
     * @return Builder<MediaFile>
     */
    public function query(Member|Coach|Incharge $person): Builder
    {
        return MediaFile::query()
            ->where('organization_id', $person->organization_id)
            ->where(function (Builder $query) use ($person): void {
                $query->where(fn (Builder $direct) => $direct
                    ->where('mediable_type', $person::class)
                    ->where('mediable_id', $person->id));

                if ($person instanceof Member) {
                    $query->orWhere(fn (Builder $participations) => $participations
                        ->where('mediable_type', Participation::class)
                        ->whereIn('mediable_id', Participation::forMember($person)->select('id')));
                }
            });
    }

    /**
     * The filter options always cover all photos, so a filter can be changed without clearing it first.
     *
     * @param  array{tournament_id?: ?string, sport_id?: ?string, session_id?: ?string, medal_type?: ?string, tag?: ?string}  $filters
     * @return array{data: list<array<string, mixed>>, tagged: list<array<string, mixed>>, total: int, options: array<string, list<mixed>>}
     */
    public function forPerson(Member|Coach|Incharge $person, array $filters = []): array
    {
        $files = $this->query($person)
            ->with(['uploader:id,name', 'mediable'])
            ->latest()
            ->latest('id')
            ->get()
            ->loadMorph('mediable', [
                Participation::class => ['event.tournament.tier', 'event.sport', 'session', 'achievement'],
            ]);

        $matching = $files->filter(fn (MediaFile $file): bool => $this->matches($file, array_filter($filters)));
        [$direct, $fromEvents] = $matching->partition(fn (MediaFile $file): bool => $file->participation() === null);

        return [
            'data' => $this->byTournament($fromEvents),
            'tagged' => $this->byTag($direct),
            'total' => $matching->count(),
            'options' => $this->options($files),
        ];
    }

    /**
     * @param  array<string, string>  $filters
     */
    private function matches(MediaFile $file, array $filters): bool
    {
        $participation = $file->participation();
        $values = [
            'tournament_id' => $participation?->event?->tournament_id,
            'sport_id' => $participation?->event?->sport_id,
            'session_id' => $participation?->session_id,
            'medal_type' => $participation?->achievement?->medal_type,
            'tag' => $file->tag,
        ];

        foreach ($filters as $name => $wanted) {
            if ((string) $values[$name] !== $wanted) {
                return false;
            }
        }

        return true;
    }

    /**
     * @param  Collection<int, MediaFile>  $files
     * @return list<array<string, mixed>>
     */
    private function byTournament(Collection $files): array
    {
        return $files
            ->groupBy(fn (MediaFile $file): int => $file->participation()->event->tournament_id)
            ->map(function (Collection $tournamentFiles): array {
                $tournament = $tournamentFiles->first()->participation()->event->tournament;

                return [
                    'tournament' => $tournament ? [
                        'id' => $tournament->id,
                        'name' => $tournament->name,
                        'date_from' => $tournament->date_from?->toDateString(),
                        'tier' => ['code' => $tournament->tier->code, 'name' => $tournament->tier->label],
                    ] : null,
                    'events' => $this->byEvent($tournamentFiles),
                    'total' => $tournamentFiles->count(),
                ];
            })
            ->values()
            ->all();
    }

    /**
     * @param  Collection<int, MediaFile>  $files
     * @return list<array<string, mixed>>
     */
    private function byEvent(Collection $files): array
    {
        return $files
            ->groupBy(fn (MediaFile $file): int => $file->participation()->event_id)
            ->map(function (Collection $eventFiles): array {
                $event = $eventFiles->first()->participation()->event;

                return [
                    'event' => [
                        'id' => $event->id,
                        'name' => $event->name,
                        'sport' => $this->option($event->sport),
                    ],
                    'media' => $this->resources($eventFiles),
                    'count' => $eventFiles->count(),
                ];
            })
            ->values()
            ->all();
    }

    /**
     * @param  Collection<int, MediaFile>  $files
     * @return list<array<string, mixed>>
     */
    private function byTag(Collection $files): array
    {
        return $files
            ->groupBy(fn (MediaFile $file): string => (string) $file->tag)
            ->map(fn (Collection $tagFiles): array => [
                'tag' => $tagFiles->first()->tag,
                'media' => $this->resources($tagFiles),
                'count' => $tagFiles->count(),
            ])
            ->values()
            ->all();
    }

    /**
     * @param  Collection<int, MediaFile>  $files
     * @return array{tournaments: list<mixed>, sports: list<mixed>, sessions: list<mixed>, tags: list<mixed>}
     */
    private function options(Collection $files): array
    {
        $participations = $files->map(fn (MediaFile $file): ?Participation => $file->participation())->filter();

        return [
            'tournaments' => $this->uniqueOptions($participations->map(fn (Participation $participation) => $participation->event->tournament)),
            'sports' => $this->uniqueOptions($participations->map(fn (Participation $participation) => $participation->event->sport)),
            'sessions' => $this->uniqueOptions($participations->map(fn (Participation $participation) => $participation->session)),
            'tags' => $files->pluck('tag')->filter()->unique()->sort()->values()->all(),
        ];
    }

    /**
     * @template TModel of Model
     *
     * @param  Collection<int, covariant TModel|null>  $models
     * @return list<array{id: int, name: string}>
     */
    private function uniqueOptions(Collection $models): array
    {
        return $models
            ->filter()
            ->unique('id')
            ->map(fn (Model $model): ?array => $this->option($model))
            ->values()
            ->all();
    }

    /**
     * @return array{id: int, name: string}|null
     */
    private function option(?Model $model): ?array
    {
        return $model === null ? null : ['id' => $model->getKey(), 'name' => $model->getAttribute('name')];
    }

    /**
     * @param  Collection<int, MediaFile>  $files
     * @return list<array<string, mixed>>
     */
    private function resources(Collection $files): array
    {
        return MediaFileResource::collection($files->values())->resolve();
    }
}
