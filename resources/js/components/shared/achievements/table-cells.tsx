import type { ReactNode } from 'react';
import { MedalBadge } from '@/components/shared/medal-badge';
import { Badge } from '@/components/ui/badge';
import { TableCell } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { teamOrIndividualLabel } from '@/lib/coach';

export function EmptyValue() {
    return <span className="text-muted-foreground">—</span>;
}

export function MedalCell({
    medal,
    position,
}: {
    medal: string | null;
    position?: number | null;
}) {
    const { t } = useTranslation();

    return (
        <TableCell>
            {medal ? <MedalBadge medal={medal} /> : null}
            {position ? (
                <CellNote text={`${t('Position')}: ${position}`} />
            ) : null}
            {!medal && !position ? <EmptyValue /> : null}
        </TableCell>
    );
}

export function TeamOrIndividualCell({
    kind,
}: {
    kind: 'team' | 'individual' | null;
}) {
    const { t } = useTranslation();

    return (
        <TableCell>
            {kind ? (
                <Badge variant="secondary">
                    {teamOrIndividualLabel(kind, t)}
                </Badge>
            ) : (
                <EmptyValue />
            )}
        </TableCell>
    );
}

/** Text on one line; the full text shows on hover. */
export function ShortTextCell({
    text,
    children,
}: {
    text: string | null;
    children?: ReactNode;
}) {
    return (
        <TableCell className="max-w-[12rem]">
            <span className="block truncate" title={text ?? undefined}>
                {text ?? '—'}
            </span>
            {children}
        </TableCell>
    );
}

/** Small grey line below the main text of a cell; the full text shows on hover. */
export function CellNote({ text }: { text: string | null | undefined }) {
    if (!text) {
        return null;
    }

    return (
        <div className="truncate text-xs text-muted-foreground" title={text}>
            {text}
        </div>
    );
}
