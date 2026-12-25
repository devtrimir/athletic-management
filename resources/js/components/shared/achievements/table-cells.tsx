import { Award } from 'lucide-react';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { TableCell } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { teamOrIndividualLabel } from '@/lib/coach';
import { cn } from '@/lib/utils';

const MEDAL_CLASSES: Record<string, string> = {
    GOLD: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300',
    SILVER: 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-900/60 dark:bg-slate-950/40 dark:text-slate-300',
    BRONZE: 'border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-900/60 dark:bg-orange-950/40 dark:text-orange-300',
    MERIT: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300',
};

const OTHER_MEDAL_CLASS = 'border-border bg-muted/40 text-muted-foreground';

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
            {medal ? (
                <Badge
                    variant="outline"
                    className={cn(
                        'gap-1.5',
                        MEDAL_CLASSES[medal] ?? OTHER_MEDAL_CLASS,
                    )}
                >
                    <Award className="size-3.5" />
                    {t(medal)}
                </Badge>
            ) : null}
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
