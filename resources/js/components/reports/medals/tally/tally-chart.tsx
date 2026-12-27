import { MEDAL_COLORS, MEDAL_TYPES } from '@/lib/medals';
import { ReportChart } from '../../report-chart';
import type { ReportChartDefinition } from '../../report-chart';
import type { TallyRow } from './types';

const TALLY_CHART: ReportChartDefinition = {
    title: 'Medals by tier',
    series: MEDAL_TYPES.map((medal) => ({
        key: medal,
        label: medal,
        color: MEDAL_COLORS[medal],
    })),
    choose: 'first',
    chosenLabel: 'Highest tiers',
};

/** The counted medals of each tier. Display-only medals are left out, as in the total. */
export function TallyChart({ rows }: { rows: TallyRow[] }) {
    return (
        <ReportChart
            definition={TALLY_CHART}
            rows={rows.map(({ tier, GOLD, SILVER, BRONZE, MERIT }) => ({
                name: tier.label,
                GOLD,
                SILVER,
                BRONZE,
                MERIT,
            }))}
        />
    );
}
