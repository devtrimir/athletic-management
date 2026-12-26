import MemberMediaController from '@/actions/App/Http/Controllers/Api/V1/MemberMediaController';
import type { MediaFile, MediaFilters, MemberMedia } from './types';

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

/** Every photo in display order, so the gallery can step across sections. */
export function allMediaFiles(media: MemberMedia): MediaFile[] {
    return [
        ...media.tagged.flatMap((group) => group.media),
        ...media.data.flatMap((tournament) =>
            tournament.events.flatMap((event) => event.media),
        ),
    ];
}
