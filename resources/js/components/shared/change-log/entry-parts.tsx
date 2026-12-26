import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import { humanizeField, humanizeValue } from './humanize';
import type { AuditChange } from './types';

export function ActionBadge({ action }: { action: string }) {
    const { t } = useTranslation();

    return (
        <Badge variant="outline" className="text-xs capitalize">
            {t(action)}
        </Badge>
    );
}

export function SubjectBadge({ subject }: { subject: string }) {
    const { t } = useTranslation();

    return (
        <Badge variant="secondary" className="text-xs">
            {t(subject)}
        </Badge>
    );
}

/** One changed field, with its old value crossed out when there was one. */
export function FieldChange({ change }: { change: AuditChange }) {
    return (
        <>
            <span className="font-medium">{humanizeField(change.field)}:</span>{' '}
            {change.old !== null && (
                <>
                    <span className="text-muted-foreground line-through">
                        {humanizeValue(change.old)}
                    </span>
                    {' → '}
                </>
            )}
            <span>{humanizeValue(change.new)}</span>
        </>
    );
}
