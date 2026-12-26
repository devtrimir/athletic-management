export type AuditChange = {
    field: string;
    old: string | null;
    new: string | null;
};

export type AuditEntry = {
    id: number;
    action: string;
    subject: string;
    at: string;
    date: string;
    year: string;
    displayDate: string;
    displayAt: string;
    by: string | null;
    changes: AuditChange[];
};

/** What each view of the change log needs. */
export type ChangeLogViewProps = {
    entries: AuditEntry[];
    /** Subject of the page itself, such as "Member"; entries about it get no subject badge. */
    primaryEntity: string;
};
