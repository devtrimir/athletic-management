export type RowResult = 'created' | 'updated' | 'skipped' | 'failed';

export type ImportRow = {
    row: number;
    pno: string | null;
    name: string;
    result: RowResult;
    errors: string[];
};

export type RowEvent = {
    import_id: number;
    row: number;
    pno: string | null;
    name: string;
    result: RowResult;
    errors: string[];
    processed: number;
};

export type ImportCounts = {
    created: number;
    updated: number;
    skipped: number;
    failed: number;
};

export type FinishedEvent = {
    import_id: number;
    filename: string;
    status: string;
    uploaded_by: number;
    counts: ImportCounts;
    error_count: number;
    template_error: string | null;
};

export type ImportSession = {
    importId: number;
    filename: string;
    rows: ImportRow[];
    status: 'importing' | 'finished';
    result: FinishedEvent | null;
};
