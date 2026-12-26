export type AuditLogEntry = {
    id: number;
    at: string;
    entity: string;
    entity_id: number | null;
    action: string;
    source: string | null;
    actor_type: string | null;
    actor_name: string | null;
    ip_address: string | null;
    user_agent: string | null;
    url: string | null;
    http_method: string | null;
    request_id: string | null;
    diff: Record<string, unknown> | null;
};

export type AuditLogFilters = {
    entity: string | null;
    action: string | null;
    actor_type: string | null;
    source: string | null;
    from: string | null;
    to: string | null;
    q: string | null;
};

/** Choices of the filters. */
export type AuditLogFilterLists = {
    entities: string[];
    actions: string[];
};

/** Data the server sends to the audit log page. */
export type AuditLogsIndexProps = AuditLogFilterLists & {
    logs: {
        data: AuditLogEntry[];
        total?: number;
    };
    filters: AuditLogFilters;
};
