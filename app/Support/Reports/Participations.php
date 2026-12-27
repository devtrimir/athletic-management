<?php

declare(strict_types=1);

namespace App\Support\Reports;

use App\Support\RankLabels;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;

/** Who played in which tournament and event, with the medal if there is one. */
class Participations
{
    public function __construct(private readonly RankLabels $ranks) {}

    /**
     * Uses the table aliases that MedalsFilters needs. The report adds the order;
     * a participation without a medal has nothing in those of the medal (`a`).
     *
     * @param  array<string, mixed>  $filters  Keys of MedalsFilters, as lists or as the older single keys.
     */
    public function query(int $orgId, array $filters): Builder
    {
        $tierLabel = app()->getLocale() === 'en' ? 'label_en' : 'label_hi';

        $query = DB::table('participations as p')
            ->leftJoin('achievements as a', 'a.participation_id', '=', 'p.id')
            ->join('members as m', 'm.id', '=', 'p.member_id')
            ->leftJoin('units as u', 'u.id', '=', 'm.current_unit_id')
            ->leftJoin('districts as d', 'd.id', '=', 'm.posting_district_id')
            ->leftJoin('teams as team', 'team.id', '=', 'p.team_id')
            ->join('events as e', 'e.id', '=', 'p.event_id')
            ->join('tournaments as t', 't.id', '=', 'e.tournament_id')
            ->leftJoin('tournament_tiers as tt', 'tt.id', '=', 't.tier_id')
            ->leftJoin('sports as s', 's.id', '=', 'e.sport_id')
            ->leftJoin('sport_sessions as ss', 'ss.id', '=', 't.session_id')
            ->select([
                'p.id as participation_id',
                'm.id as member_id',
                'm.member_code',
                'm.pno',
                'm.full_name',
                'm.rank',
                'm.photo_path',
                't.id as tournament_id',
                't.name as tournament_name',
                't.date_from',
                "tt.{$tierLabel} as tier_label",
                'e.sport_id',
                's.name as sport_name',
                'e.id as event_id',
                'e.name as event_name',
                'e.event_type',
                'e.discipline',
                'ss.name as session_name',
                'a.id as achievement_id',
                'a.medal_type',
                'a.remarks',
                'team.name as team',
            ])
            ->selectRaw('COALESCE(a.position, p.position) as position')
            ->selectRaw('COALESCE(u.name, d.name) as posting')
            ->where('t.organization_id', $orgId)
            ->whereNull('t.deleted_at')
            ->whereNull('m.deleted_at');

        return MedalsFilters::apply($query, $filters);
    }

    /** The newest tournament first. One without a date comes last. */
    public static function newestFirst(Builder $query): Builder
    {
        return $query->orderByRaw('t.date_from IS NULL')->orderByDesc('t.date_from');
    }

    /** @return array<string, mixed> A record of the query as a row of `columns()`. */
    public function row(object $record): array
    {
        return [
            'member' => [
                'id' => $record->member_id,
                'member_code' => $record->member_code,
                'pno' => $record->pno,
                'full_name' => $record->full_name,
                'rank' => $record->rank,
                'photo_path' => $record->photo_path,
                'posting' => $record->posting,
            ],
            'tournament' => [
                'id' => $record->tournament_id,
                'name' => $record->tournament_name,
                'date_from' => $record->date_from !== null ? substr((string) $record->date_from, 0, 10) : null,
                'tier_label' => $record->tier_label,
                'sport_name' => $record->sport_name,
            ],
            'event' => [
                'id' => $record->event_id,
                'name' => $record->event_name,
                'discipline' => $record->discipline,
            ],
            'session' => ['name' => $record->session_name ?? ''],
            'medal_type' => $record->medal_type,
            'position' => $record->position,
            'team' => $record->team,
            'remarks' => $record->remarks,
        ];
    }

    /**
     * @param  bool  $isAthleteInHeading  The heading names the athlete already, but the hidden columns help to sort an Excel file.
     * @return list<ReportColumn>
     */
    public function columns(bool $isAthleteInHeading = false): array
    {
        $event = __('Event');

        return [
            ...$this->athleteColumns($isAthleteInHeading),
            new ReportColumn('medal_type', __('Medal'), type: ReportColumn::MEDAL, format: ReportColumn::codeName(...)),
            new ReportColumn('position', __('Position')),
            new ReportColumn('sport', __('Sport'), 'tournament.sport_name', group: $event),
            new ReportColumn('event', $event, 'event.name', group: $event),
            new ReportColumn('discipline', __('Discipline'), 'event.discipline', group: $event, hiddenByDefault: true),
            new ReportColumn('team', __('Team'), group: $event),
            ...$this->tournamentColumns(),
            new ReportColumn('remarks', __('Remarks'), hiddenByDefault: true),
        ];
    }

    /** @return list<ReportColumn> */
    public function athleteColumns(bool $isInHeading = false): array
    {
        $athlete = __('Athlete');

        return [
            new ReportColumn('photo', __('Photo'), 'member.photo_path', group: $athlete, hiddenByDefault: $isInHeading, type: ReportColumn::PHOTO),
            new ReportColumn('member', __('Name'), 'member.full_name', group: $athlete, required: true, type: ReportColumn::PROFILE),
            new ReportColumn('pno', __('PNO'), 'member.pno', group: $athlete, hiddenByDefault: $isInHeading),
            new ReportColumn('rank', __('Rank'), 'member.rank', group: $athlete, hiddenByDefault: $isInHeading, format: $this->ranks->label(...)),
            new ReportColumn('posting', __('Posting'), 'member.posting', group: $athlete, hiddenByDefault: $isInHeading),
        ];
    }

    /** @return list<ReportColumn> */
    public function tournamentColumns(bool $isRequired = false): array
    {
        $tournament = __('Tournament');

        return [
            new ReportColumn('tournament', $tournament, 'tournament.name', group: $tournament, required: $isRequired),
            new ReportColumn('date', __('Date'), 'tournament.date_from', group: $tournament, format: ReportColumn::dateText(...)),
            new ReportColumn('tier', __('Tier'), 'tournament.tier_label', group: $tournament),
            new ReportColumn('session', __('Session'), 'session.name', group: $tournament),
        ];
    }

    /**
     * What makes a medal the same one: the players of a team share a medal, which counts once.
     *
     * @param  object  $record  With `event_type`, `event_id`, `medal_type` and `achievement_id`.
     */
    public static function medalKey(object $record): string
    {
        return $record->event_type === 'team'
            ? 'team:'.$record->event_id.':'.$record->medal_type
            : 'achievement:'.$record->achievement_id;
    }
}
