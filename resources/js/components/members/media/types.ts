export type MediaFile = {
    id: number;
    url: string;
    original_name: string;
    mime_type: string;
    size_bytes: number;
    caption: string | null;
    uploaded_by: { id: number; name: string };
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

export type MemberMedia = {
    data: TournamentMedia[];
    total: number;
};

export type MediaViewMode = 'grid' | 'list' | 'large';

export type MediaFilters = {
    tournament_id: string;
    sport_id: string;
    session_id: string;
    medal_type: string;
};

export type MediaFilterOption = { id: number | string; name: string };

/** Props shared by the grid and list versions of one photo. */
export type MediaItemProps = {
    file: MediaFile;
    onOpen: () => void;
    onDelete: () => void;
    canDelete: boolean;
    deleting: boolean;
};

export type UploadItem = {
    localId: string;
    file: File;
    progress: number;
    status: 'uploading' | 'done' | 'error';
    error?: string;
};
