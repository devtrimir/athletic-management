import {
    SerialCell,
    SerialHead,
} from '@/components/data-table/table-primitives';
import { QuickViewSection } from '@/components/shared/quick-view-section';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import type { TeamHistoryItem } from './types';

export function TeamHistorySection({
    history,
}: {
    history: TeamHistoryItem[];
}) {
    const { t } = useTranslation();

    if (history.length === 0) {
        return null;
    }

    return (
        <QuickViewSection title={t('Team history')}>
            <Table>
                <TableHeader>
                    <TableRow>
                        <SerialHead />
                        <TableHead>{t('Team')}</TableHead>
                        <TableHead>{t('Session')}</TableHead>
                        <TableHead>{t('Role')}</TableHead>
                        <TableHead>{t('Joined')}</TableHead>
                        <TableHead>{t('Left')}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {history.map((th, i) => (
                        <TableRow key={i}>
                            <SerialCell number={i + 1} />
                            <TableCell className="font-medium">
                                {th.team_name ?? '—'}
                            </TableCell>
                            <TableCell>{th.session_name ?? '—'}</TableCell>
                            <TableCell>{t(th.role)}</TableCell>
                            <TableCell className="font-mono text-xs">
                                {formatDate(th.joined_on) ?? '—'}
                            </TableCell>
                            <TableCell className="font-mono text-xs">
                                {formatDate(th.left_on) ?? t('Present')}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </QuickViewSection>
    );
}
