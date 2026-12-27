import { ChevronDown, ChevronRight } from 'lucide-react';
import type { MouseEvent } from 'react';
import { useTableColumns } from '@/components/data-table/table-columns';
import {
    ListingCell,
    SerialCell,
} from '@/components/data-table/table-primitives';
import { fieldLabel } from '@/components/shared/change-log/humanize';
import { Badge } from '@/components/ui/badge';
import { TableRow } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { translateValue } from '@/lib/translate-value';
import { AuditLogDetails } from './audit-log-details';
import type { AuditLogEntry } from './types';

export function AuditLogRow({
    log,
    serial,
    expanded,
    onToggle,
    onShowRequest,
}: {
    log: AuditLogEntry;
    serial: number;
    expanded: boolean;
    onToggle: () => void;
    onShowRequest: (requestId: string) => void;
}) {
    const { t } = useTranslation();
    const { shownIds } = useTableColumns();
    const ToggleIcon = expanded ? ChevronDown : ChevronRight;

    return (
        <>
            <TableRow className="cursor-pointer" onClick={onToggle}>
                <ListingCell column="toggle">
                    <button
                        type="button"
                        className="flex size-6 items-center justify-center rounded-sm"
                        aria-expanded={expanded}
                        aria-label={t('Details')}
                        onClick={(event) => {
                            // The row itself would toggle it back.
                            event.stopPropagation();
                            onToggle();
                        }}
                    >
                        <ToggleIcon className="size-3.5" />
                    </button>
                </ListingCell>
                <SerialCell number={serial} />
                <ListingCell column="when">
                    {formatDate(new Date(log.at), '-')}{' '}
                    <span className="text-muted-foreground">
                        {new Date(log.at).toLocaleTimeString()}
                    </span>
                </ListingCell>
                <ListingCell column="actor">
                    <Actor name={log.actor_name} type={log.actor_type} />
                </ListingCell>
                <ListingCell column="action">
                    <Badge
                        variant="outline"
                        className="px-1.5 py-0 text-[10px]"
                    >
                        {translateValue(log.action, t)}
                    </Badge>
                </ListingCell>
                <ListingCell column="record">
                    {fieldLabel(log.entity, t)}
                    {log.entity_id ? ` #${log.entity_id}` : ''}
                </ListingCell>
                <ListingCell column="source">
                    {translateValue(log.source, t)}
                </ListingCell>
                <ListingCell column="ip_address">
                    {log.ip_address ?? '-'}
                </ListingCell>
                <ListingCell column="request">
                    <RequestButton
                        requestId={log.request_id}
                        onShowRequest={onShowRequest}
                    />
                </ListingCell>
            </TableRow>
            {expanded && (
                <TableRow className="hover:bg-transparent">
                    <ListingCell
                        colSpan={shownIds.length}
                        className="border-b bg-muted/20 p-3 text-xs"
                    >
                        <AuditLogDetails log={log} />
                    </ListingCell>
                </TableRow>
            )}
        </>
    );
}

/** Name with the type behind it, or only the type when there is no name. */
function Actor({ name, type }: { name: string | null; type: string | null }) {
    const { t } = useTranslation();
    const typeLabel = translateValue(type, t);

    if (!name) {
        return <span className="font-medium">{typeLabel}</span>;
    }

    return (
        <>
            <span className="font-medium">{name}</span>{' '}
            {type && <span className="text-muted-foreground">{typeLabel}</span>}
        </>
    );
}

function RequestButton({
    requestId,
    onShowRequest,
}: {
    requestId: string | null;
    onShowRequest: (requestId: string) => void;
}) {
    const { t } = useTranslation();

    if (!requestId) {
        return '-';
    }

    function showRequest(event: MouseEvent) {
        // The row itself opens and closes the entry on a click.
        event.stopPropagation();
        onShowRequest(requestId ?? '');
    }

    return (
        <button
            type="button"
            title={t('Show everything from this request')}
            className="font-mono text-primary hover:underline"
            onClick={showRequest}
        >
            {requestId.slice(0, 8)}
        </button>
    );
}
