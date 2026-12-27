import { DiffView } from '@/components/audit/diff-view';
import { useTranslation } from '@/hooks/use-translation';
import type { AuditLogEntry } from './types';

/** Request and changed values of an entry, shown below its row. */
export function AuditLogDetails({ log }: { log: AuditLogEntry }) {
    const { t } = useTranslation();

    return (
        <>
            <dl className="mb-2 grid gap-1 sm:grid-cols-2">
                <RequestDetail
                    label={t('URL')}
                    value={`${log.http_method ?? ''} ${log.url ?? '-'}`}
                />
                <RequestDetail
                    label={t('Device')}
                    value={log.user_agent ?? '-'}
                />
            </dl>
            <DiffView diff={log.diff} />
        </>
    );
}

function RequestDetail({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <dt className="inline text-muted-foreground">{label}: </dt>
            <dd className="inline break-all">{value}</dd>
        </div>
    );
}
