import { MetricValue } from '@/components/dashboard/stat-cards';
import { useTranslation } from '@/hooks/use-translation';
import { strengthAthletesUrl } from './strength-urls';
import type { ReportCells } from './types';

/** The number of athletes of each level, above the Strength Report. Each number opens the names. */
export function LevelNumbers({
    levels,
    totals,
    filters,
}: {
    levels: string[];
    /** The total row of the report; there is none without athletes. */
    totals: ReportCells | null;
    filters: Record<string, string>;
}) {
    const { t } = useTranslation();
    const countKeyOf = (level: string) => `level_${level.toLowerCase()}`;

    // On the "Level" tab each level is a row of the table, so its totals have no levels.
    if (totals === null || !(countKeyOf(levels[0]) in totals)) {
        return null;
    }

    return (
        <div className="grid shrink-0 grid-cols-3 gap-2 lg:grid-cols-6">
            {levels.map((level) => {
                const countKey = countKeyOf(level);
                const value = Number(totals[countKey]);

                return (
                    <MetricValue
                        key={level}
                        metric={{
                            label: t(level),
                            value,
                            tone: value === 0 ? 'inactive' : 'total',
                            href:
                                value === 0
                                    ? undefined
                                    : strengthAthletesUrl(filters, countKey),
                        }}
                    />
                );
            })}
        </div>
    );
}
