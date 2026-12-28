import type { MediaFile, MediaFilters, PersonMedia } from './types';

export function filteredMediaUrl(url: string, filters: MediaFilters): string {
    const params = new URLSearchParams();

    for (const [name, value] of Object.entries(filters)) {
        if (value) {
            params.set(`filter[${name}]`, value);
        }
    }

    const query = params.toString();

    return query ? `${url}?${query}` : url;
}

/** Every photo in display order, so the gallery can step across sections. */
export function allMediaFiles(media: PersonMedia): MediaFile[] {
    return [
        ...media.tagged.flatMap((group) => group.media),
        ...media.data.flatMap((tournament) =>
            tournament.events.flatMap((event) => event.media),
        ),
    ];
}
