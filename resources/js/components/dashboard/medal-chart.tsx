import { Award } from 'lucide-react';
import { CountBarChart } from '@/components/shared/charts';
import { useTranslation } from '@/hooks/use-translation';
import { MEDAL_COLORS } from '@/lib/medals';
import { ChartPanel } from './chart-panel';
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
        { name: t('Gold'), value: medals.gold, color: MEDAL_COLORS.GOLD },
        { name: t('Silver'), value: medals.silver, color: MEDAL_COLORS.SILVER },
        { name: t('Bronze'), value: medals.bronze, color: MEDAL_COLORS.BRONZE },
        { name: t('Merit'), value: medals.merit, color: MEDAL_COLORS.MERIT },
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
