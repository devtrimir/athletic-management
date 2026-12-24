import { AlertTriangle, CheckCircle2, CircleSlash } from 'lucide-react';
import {
    SerialCell,
    SerialHead,
} from '@/components/data-table/table-primitives';
import { Badge } from '@/components/ui/badge';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import type { BackfillPreview, PreviewRow } from './types';

const STATUS_ICONS = {
    ready: <CheckCircle2 className="h-4 w-4 text-emerald-600" />,
    warning: <AlertTriangle className="h-4 w-4 text-amber-600" />,
    blocked: <CircleSlash className="h-4 w-4 text-destructive" />,
};

function PreviewTableRow({ row, number }: { row: PreviewRow; number: number }) {
    const { t } = useTranslation();

    return (
        <TableRow>
            <SerialCell number={number} />
            <TableCell>
                <div className="flex items-center gap-1.5">
                    {STATUS_ICONS[row.status]}
                    <span className="text-xs font-medium">{t(row.status)}</span>
                </div>
            </TableCell>
            <TableCell className="font-medium">
                {row.full_name ?? row.lookup ?? '—'}
            </TableCell>
            <TableCell className="font-mono text-xs">
                {row.pno ?? '—'}
            </TableCell>
            <TableCell>{t(row.role)}</TableCell>
            <TableCell>{row.joined_on ?? '—'}</TableCell>
            <TableCell>{row.left_on ?? '—'}</TableCell>
            <TableCell className="max-w-xs text-xs text-muted-foreground">
                {row.messages.length > 0 ? row.messages.join(' ') : '—'}
            </TableCell>
        </TableRow>
    );
}

/** Shows what will happen to each row before anything is saved. */
export function BackfillPreviewTable({
    preview: { rows, summary },
}: {
    preview: BackfillPreview;
}) {
    const { t } = useTranslation();

    return (
        <div className="space-y-3 rounded-xl border bg-background/70 p-3">
            <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary">
                    {t('Ready')}: {summary.ready}
                </Badge>
                <Badge variant="outline">
                    {t('Warnings')}: {summary.warning}
                </Badge>
                <Badge variant="destructive">
                    {t('Blocked')}: {summary.blocked}
                </Badge>
            </div>
            <div className="max-h-72 overflow-y-auto rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted/40">
                            <SerialHead />
                            <TableHead>{t('Status')}</TableHead>
                            <TableHead>{t('Name')}</TableHead>
                            <TableHead>{t('PNO')}</TableHead>
                            <TableHead>{t('Role')}</TableHead>
                            <TableHead>{t('Joined on')}</TableHead>
                            <TableHead>{t('Left on')}</TableHead>
                            <TableHead>{t('Notes')}</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {rows.map((row, index) => (
                            <PreviewTableRow
                                key={row.index}
                                row={row}
                                number={index + 1}
                            />
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
