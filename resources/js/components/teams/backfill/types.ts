export type BackfillData = {
    member_ids: string[];
    session_id: string;
    role: string;
    joined_on: string;
    left_on: string;
    reason: string;
    paste: string;
};

export type PreviewRow = {
    index: number;
    lookup: string | null;
    full_name: string | null;
    pno: string | null;
    role: string;
    joined_on: string | null;
    left_on: string | null;
    status: 'ready' | 'warning' | 'blocked';
    messages: string[];
};

export type BackfillPreview = {
    rows: PreviewRow[];
    summary: {
        ready: number;
        warning: number;
        blocked: number;
    };
};
