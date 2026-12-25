import { Activity, ShieldCheck, Swords } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import { genderLabel } from '@/lib/coach';
import { ChartPanel } from './chart-panel';
import { CountBarChart, DonutChart } from './charts';
import type { ChartItem } from './charts';
import type { MemberStats } from './types';

const LEVEL_LABELS: Record<string, string> = {
    ZONAL: 'ज़ोनल',
    NATIONAL: 'राष्ट्रीय',
    INTERNATIONAL: 'अंतरराष्ट्रीय',
    AIPSC: 'AIPSC',
};

const LEVEL_COLORS = ['#6366f1', '#8b5cf6', '#a78bfa', '#c4b5fd'];
const GENDER_COLORS = ['#3b82f6', '#ec4899', '#10b981'];

/** Turns counts per code into chart items; the colors repeat when they run out. */
function chartItems(
    counts: Record<string, number>,
    colors: string[],
    label: (code: string) => string,
): ChartItem[] {
    return Object.entries(counts).map(([code, value], index) => ({
        name: label(code),
        value,
        color: colors[index % colors.length],
    }));
}

export function MemberCharts({ members }: { members: MemberStats }) {
    const { t } = useTranslation();

    const roster = [
        { name: t('Active roster'), value: members.active, color: '#10b981' },
        {
            name: t('Inactive / not current'),
            value: members.inactive,
            color: '#94a3b8',
        },
    ];
    const levels = chartItems(
        members.by_level,
        LEVEL_COLORS,
        (code) => LEVEL_LABELS[code] ?? code,
    );
    const genders = chartItems(members.by_gender, GENDER_COLORS, (code) =>
        genderLabel(code, t),
    );

    return (
        <>
            <ChartPanel
                title={t('Roster Health')}
                description={t('Selected session active roster')}
                icon={Activity}
                iconClassName="text-emerald-500"
                items={roster}
                emptyText={t('No member roster data yet')}
            >
                <DonutChart
                    items={roster}
                    outerRadius={72}
                    legendClassName="grid grid-cols-2 gap-2"
                />
            </ChartPanel>
            <ChartPanel
                title={t('Active Members by Level')}
                description={t('Selected session active roster')}
                icon={Swords}
                iconClassName="text-violet-500"
                items={levels}
                emptyText={t('No active member level data yet')}
            >
                <CountBarChart
                    items={levels}
                    barSize={28}
                    nameFontSize={11}
                    valueLabel={t('Members')}
                />
            </ChartPanel>
            <ChartPanel
                title={t('Active Members by Gender')}
                description={t('Selected session active roster')}
                icon={ShieldCheck}
                iconClassName="text-blue-500"
                items={genders}
                emptyText={t('No active member gender data yet')}
            >
                <DonutChart
                    items={genders}
                    outerRadius={68}
                    legendClassName="flex flex-wrap justify-center gap-4"
                />
            </ChartPanel>
        </>
    );
}
