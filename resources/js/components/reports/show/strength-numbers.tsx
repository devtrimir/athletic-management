import { MetricValue } from '@/components/dashboard/stat-cards';
import { strengthAthletesUrl } from './strength-urls';
import type { ReportTableData } from './types';

/** Columns of the Strength Report whose totals are shown large, one line each. A small screen has one line to swipe, so the table keeps its room. */
const NUMBER_ROWS = [
    [
        'level_international',
        'level_national',
        'level_aipsc',
        'level_state',
        'level_zonal',
        'level_other',
    ],
    ['medal_any', 'medal_gold', 'medal_silver', 'medal_bronze', 'medal_none'],
];

/** The athletes by level and by medal, above the Strength Report. Each number opens the names. */
export function StrengthNumbers({
    table: { columns, totals },
    filters,
}: {
    table: ReportTableData;
    filters: Record<string, string>;
}) {
    // There is no total without athletes.
    if (totals === null) {
        return null;
    }

    return (
        <div className="flex shrink-0 gap-2 overflow-x-auto lg:flex-col">
            {NUMBER_ROWS.map((keys) => (
                <div
                    key={keys[0]}
                    className="grid auto-cols-[minmax(7rem,1fr)] grid-flow-col gap-2 empty:hidden"
                >
                    {/* On the "Level" tab each level is a row of the table, so its columns are missing. */}
                    {columns
                        .filter(({ key }) => keys.includes(key))
                        .map(({ key, label }) => {
                            const value = Number(totals[key]);

                            return (
                                <MetricValue
                                    key={key}
                                    metric={{
                                        label,
                                        value,
                                        tone:
                                            value === 0 ? 'inactive' : 'total',
                                        href:
                                            value === 0
                                                ? undefined
                                                : strengthAthletesUrl(
                                                      filters,
                                                      key,
                                                  ),
                                    }}
                                />
                            );
                        })}
                </div>
            ))}
        </div>
    );
}
