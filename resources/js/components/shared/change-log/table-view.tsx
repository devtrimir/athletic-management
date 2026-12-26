import {
    SerialCell,
    SerialHead,
} from '@/components/data-table/table-primitives';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { ActionBadge, FieldChange, SubjectBadge } from './entry-parts';
import type { AuditChange, ChangeLogViewProps } from './types';

function ChangesCell({ changes }: { changes: AuditChange[] }) {
    if (changes.length === 0) {
        return <TableCell className="text-xs">—</TableCell>;
    }

    return (
        <TableCell className="text-xs">
            <ul className="space-y-0.5">
                {changes.map((change, index) => (
                    <li key={index}>
                        <FieldChange change={change} />
                    </li>
                ))}
            </ul>
        </TableCell>
    );
}

export function TableView({ entries, primaryEntity }: ChangeLogViewProps) {
    const { t } = useTranslation();

    return (
        <div className="rounded-xl border bg-card">
            <Table>
                <TableHeader>
                    <TableRow>
                        <SerialHead />
                        <TableHead className="w-40">
                            {t('Date / Time')}
                        </TableHead>
                        <TableHead className="w-32">{t('User')}</TableHead>
                        <TableHead className="w-28">{t('Action')}</TableHead>
                        <TableHead className="w-28">{t('Subject')}</TableHead>
                        <TableHead>{t('Changes')}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {entries.map((entry, index) => (
                        <TableRow key={entry.id}>
                            <SerialCell number={index + 1} />
                            <TableCell className="text-xs whitespace-nowrap text-muted-foreground">
                                {entry.displayAt}
                            </TableCell>
                            <TableCell className="text-xs">
                                {entry.by ?? '—'}
                            </TableCell>
                            <TableCell>
                                <ActionBadge action={entry.action} />
                            </TableCell>
                            <TableCell>
                                {entry.subject !== primaryEntity ? (
                                    <SubjectBadge subject={entry.subject} />
                                ) : (
                                    '—'
                                )}
                            </TableCell>
                            <ChangesCell changes={entry.changes} />
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
