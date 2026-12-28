export type MediaFile = {
    id: number;
    /** Shows the photo inside the application only. */
    url: string;
    /** Small version for grids and lists. */
    thumbnail_url: string;
    /** Saves the photo and records the download. */
    download_url: string;
    original_name: string;
    mime_type: string;
    size_bytes: number;
    caption: string | null;
    /** The uploader's tag, or the event and tournament of the photo. */
    tag: string | null;
    uploaded_by: { id: number; name: string } | null;
    created_at: string;
};

export type EventMedia = {
    event: {
        id: number;
        name: string;
        sport: { id: number; name: string } | null;
    } | null;
    media: MediaFile[];
    count: number;
};

export type TournamentMedia = {
    tournament: {
        id: number;
        name: string;
        date_from: string | null;
        tier: { code: string; name: string } | null;
    } | null;
    events: EventMedia[];
    total: number;
};

/** Photos uploaded straight to the person, outside any tournament. */
export type TaggedMedia = {
    tag: string;
    media: MediaFile[];
    count: number;
};

/** Addresses for the photos of one member, coach or team prabhari. */
export type MediaUrls = {
    list: string;
    upload: string;
    download: (ids: number[]) => string;
};

/** The photos of one member, coach or team prabhari. */
export type PersonMedia = {
    data: TournamentMedia[];
    tagged: TaggedMedia[];
    total: number;
    /** Covers all photos, also the ones hidden by the current filters. */
    options: {
        tournaments: MediaFilterOption[];
        sports: MediaFilterOption[];
        sessions: MediaFilterOption[];
        tags: string[];
    };
};

/** What the user may do with the photos of a coach or team prabhari. */
export type MediaPermissions = { upload: boolean; delete: boolean };

export type MediaViewMode = 'grid' | 'list' | 'large';

export type MediaFilters = {
    tournament_id: string;
    sport_id: string;
    session_id: string;
    medal_type: string;
    tag: string;
};

export type MediaFilterOption = { id: number | string; name: string };

/** Props shared by the grid and list versions of one photo. */
export type MediaItemProps = {
    file: MediaFile;
    selected: boolean;
    onToggle: () => void;
    onOpen: () => void;
    onDelete: () => void;
    canDelete: boolean;
};

/** What can be done with the photos, passed from the tab to each section. */
export type MediaActions = {
    viewMode: MediaViewMode;
    canDelete: boolean;
    selectedIds: number[];
    onToggle: (fileId: number) => void;
    onOpen: (file: MediaFile) => void;
    onDelete: (file: MediaFile) => void;
};

export type UploadItem = {
    localId: string;
    file: File;
    progress: number;
    /** A rejected file has the wrong type or size and is never sent. */
    status: 'waiting' | 'uploading' | 'done' | 'error' | 'rejected';
    error?: string;
};
