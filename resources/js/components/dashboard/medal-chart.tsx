import { Award } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import { ChartPanel } from './chart-panel';
import { CountBarChart } from './charts';
import type { MedalStats, SessionKind } from './types';

const TITLES: Record<SessionKind, string> = {
    current: 'Current Session Medals',
    selected: 'Selected Session Medals',
    none: 'Medal Summary',
};

export function MedalChart({
    medals,
    kind,
}: {
    medals: MedalStats;
    kind: SessionKind;
}) {
    const { t } = useTranslation();

    const items = [
        { name: t('Gold'), value: medals.gold, color: '#f59e0b' },
        { name: t('Silver'), value: medals.silver, color: '#94a3b8' },
        { name: t('Bronze'), value: medals.bronze, color: '#b45309' },
        { name: t('Merit'), value: medals.merit, color: '#3b82f6' },
    ];

    return (
        <ChartPanel
            title={t(TITLES[kind])}
            description={
                kind === 'none'
                    ? t('All recorded medals')
                    : t('Medals recorded in the selected session')
            }
            icon={Award}
            iconClassName="text-amber-500"
            items={items}
            emptyText={t('No medal data yet')}
        >
            <CountBarChart
                items={items}
                barSize={40}
                nameFontSize={12}
                valueLabel={t('Medals')}
            />
        </ChartPanel>
    );
}
