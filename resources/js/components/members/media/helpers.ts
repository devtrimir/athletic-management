import MemberMediaController from '@/actions/App/Http/Controllers/Api/V1/MemberMediaController';
import type {
    EventMedia,
    MediaFile,
    MediaFilterOption,
    MediaFilters,
    MemberMedia,
    TournamentMedia,
} from './types';

export function formatBytes(bytes: number): string {
    if (bytes < 1024) {
        return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(0)} KB`;
    }

    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function memberMediaUrl(
    memberId: number,
    filters: MediaFilters,
): string {
    const params = new URLSearchParams();

    for (const [name, value] of Object.entries(filters)) {
        if (value) {
            params.set(`filter[${name}]`, value);
        }
    }

    const url = MemberMediaController.url(memberId);
    const query = params.toString();

    return query ? `${url}?${query}` : url;
}

/** Every photo in display order, so the lightbox can step across events. */
export function allMediaFiles(media: MemberMedia | null): MediaFile[] {
    return (media?.data ?? []).flatMap((tournament) =>
        tournament.events.flatMap((event) => event.media),
    );
}

function uniqueById(options: MediaFilterOption[]): MediaFilterOption[] {
    return options.filter(
        (option, index) =>
            options.findIndex((other) => other.id === option.id) === index,
    );
}

export function tournamentOptions(
    media: MemberMedia | null,
): MediaFilterOption[] {
    return uniqueById(
        (media?.data ?? []).flatMap(({ tournament }) => tournament ?? []),
    );
}

export function sportOptions(media: MemberMedia | null): MediaFilterOption[] {
    return uniqueById(
        (media?.data ?? [])
            .flatMap(({ events }) => events)
            .flatMap(({ event }) => event?.sport ?? []),
    );
}

function removeFromEvent(event: EventMedia, fileId: number): EventMedia {
    const files = event.media.filter((file) => file.id !== fileId);
    const removedCount = event.media.length - files.length;

    return { ...event, media: files, count: event.count - removedCount };
}

function removeFromTournament(
    tournament: TournamentMedia,
    fileId: number,
): TournamentMedia {
    const removedCount = tournament.events
        .flatMap((event) => event.media)
        .filter((file) => file.id === fileId).length;

    return {
        ...tournament,
        total: tournament.total - removedCount,
        events: tournament.events
            .map((event) => removeFromEvent(event, fileId))
            .filter((event) => event.count > 0),
    };
}

/** Events and tournaments left without photos are dropped. */
export function removeMediaFile(
    media: MemberMedia,
    fileId: number,
): MemberMedia {
    return {
        ...media,
        total: media.total - 1,
        data: media.data
            .map((tournament) => removeFromTournament(tournament, fileId))
            .filter((tournament) => tournament.total > 0),
    };
}
