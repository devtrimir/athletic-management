import { useTranslation } from '@/hooks/use-translation';
import { MEDAL_TYPES } from '@/lib/medals';
import { countedMedals, tallyTotals } from '../tally/tally-totals';
import type { TallyCounts, TallyRow } from '../tally/types';

const HEADINGS = [
    'Rank',
    'Tier',
    'Gold',
    'Silver',
    'Bronze',
    'Merit',
    'Calculated',
    'Display only',
];

function CountCells({
    counts,
    isTotal = false,
}: {
    counts: TallyCounts;
    isTotal?: boolean;
}) {
    const totalClass = isTotal ? 'strong' : undefined;

    return (
        <>
            {MEDAL_TYPES.map((medal) => (
                <td key={medal} className={totalClass}>
                    {counts[medal]}
                </td>
            ))}
            <td className="strong">{countedMedals(counts)}</td>
            <td className={totalClass}>{counts.display_only}</td>
        </>
    );
}

export function TallySection({ rows }: { rows: TallyRow[] }) {
    const { t } = useTranslation();

    return (
        <table>
            <thead>
                <tr>
                    {HEADINGS.map((heading) => (
                        <th key={heading}>{t(heading)}</th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {rows.map((row, index) => (
                    <tr key={row.tier.code}>
                        <td>{index + 1}</td>
                        <td>
                            {row.tier.label}
                            <div className="muted">{row.tier.code}</div>
                        </td>
                        <CountCells counts={row} />
                    </tr>
                ))}
                {rows.length === 0 && (
                    <tr>
                        <td colSpan={HEADINGS.length}>{t('No data')}</td>
                    </tr>
                )}
            </tbody>
            {rows.length > 0 && (
                <tfoot>
                    <tr>
                        <td colSpan={2} className="strong">
                            {t('Total')}
                        </td>
                        <CountCells counts={tallyTotals(rows)} isTotal />
                    </tr>
                </tfoot>
            )}
        </table>
    );
}
