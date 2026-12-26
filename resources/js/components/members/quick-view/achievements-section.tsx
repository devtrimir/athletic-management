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
import type { AchievementItem } from './types';

const MEDAL_COLOR: Record<string, string> = {
    GOLD: 'text-yellow-600',
    SILVER: 'text-slate-500',
    BRONZE: 'text-orange-600',
};

export function AchievementsSection({
    achievements,
}: {
    achievements: AchievementItem[];
}) {
    const { t } = useTranslation();

    if (achievements.length === 0) {
        return null;
    }

    return (
        <QuickViewSection title={t('Achievements')}>
            <Table>
                <TableHeader>
                    <TableRow>
                        <SerialHead />
                        <TableHead>{t('Level')}</TableHead>
                        <TableHead>{t('Competition')}</TableHead>
                        <TableHead>{t('Event')}</TableHead>
                        <TableHead>{t('Medal')}</TableHead>
                        <TableHead>{t('Date')}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {achievements.map((a, i) => (
                        <TableRow key={i}>
                            <SerialCell number={i + 1} />
                            <TableCell className="text-xs font-medium whitespace-nowrap">
                                {t(a.level)}
                            </TableCell>
                            <TableCell className="text-xs">
                                {a.competition_details}
                            </TableCell>
                            <TableCell className="text-xs">
                                {a.event ?? '—'}
                            </TableCell>
                            <TableCell
                                className={`text-xs font-semibold ${MEDAL_COLOR[a.medal_type ?? ''] ?? ''}`}
                            >
                                {a.medal_type ? t(a.medal_type) : '—'}
                            </TableCell>
                            <TableCell className="font-mono text-xs">
                                {formatDate(a.event_date) ?? '—'}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </QuickViewSection>
    );
}
