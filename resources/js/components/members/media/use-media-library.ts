import { useHttp } from '@inertiajs/react';
import { useState } from 'react';
import { destroy } from '@/actions/App/Http/Controllers/MediaFileController';
import { getCsrfToken } from '@/lib/utils';
import { filteredMediaUrl } from './helpers';
import type { MediaFilters, PersonMedia } from './types';

const NO_FILTERS: MediaFilters = {
    tournament_id: '',
    sport_id: '',
    session_id: '',
    medal_type: '',
    tag: '',
};

/** Starts with the photos sent with the page and reloads them after each change. */
export function useMediaLibrary(listUrl: string, initialMedia: PersonMedia) {
    const [media, setMedia] = useState(initialMedia);
    const [filters, setFilters] = useState(NO_FILTERS);
    const { get, processing } = useHttp<Record<string, never>, PersonMedia>({});

    function load(nextFilters: MediaFilters): void {
        void get(filteredMediaUrl(listUrl, nextFilters), {
            onSuccess: (response) =>
                setMedia(response as unknown as PersonMedia),
        });
    }

    function applyFilters(nextFilters: MediaFilters): void {
        setFilters(nextFilters);
        load(nextFilters);
    }

    /** Resolves to false when the photo could not be deleted. */
    async function deleteFile(fileId: number): Promise<boolean> {
        const response = await fetch(destroy.url(fileId), {
            method: 'DELETE',
            headers: {
                Accept: 'application/json',
                'X-CSRF-TOKEN': getCsrfToken(),
            },
        });

        if (response.ok) {
            load(filters);
        }

        return response.ok;
    }

    return {
        media,
        loading: processing,
        filters,
        activeFilterCount: Object.values(filters).filter(Boolean).length,
        changeFilter: (name: keyof MediaFilters, value: string): void =>
            applyFilters({ ...filters, [name]: value }),
        resetFilters: (): void => applyFilters(NO_FILTERS),
        reload: (): void => load(filters),
        deleteFile,
    };
}
