import { usePage } from '@inertiajs/react';
import { Fragment } from 'react';
import { countMedals } from '@/components/members/show/achievements/achievement-groups';
import { isOtherTier } from '@/components/members/show/promotions/evidence';
import {
    PrintCells,
    PrintEmptyText,
    PrintTableFrame,
    visibleColumns,
} from '@/components/print/profile/print-table';
import { useTranslation } from '@/hooks/use-translation';
import { printValue } from '@/lib/print-values';
import { achievementColumns } from '../achievement-columns';
import { groupAchievements } from '../achievement-groups';
import { tierLabel } from '../helpers';
import { DeferredPrintSection } from '../print-section';
import type { PrintAchievement } from '../types';

function MedalSummary({ achievements }: { achievements: PrintAchievement[] }) {
    const { t } = useTranslation();
    const countedAchievements = achievements.filter(
        (row) => !isOtherTier(row.tournament.tier_code),
    );
    const medals = countMedals(
        countedAchievements.map((row) => ({
            tierCode: row.tournament.tier_code,
            medalType: row.medal_type,
        })),
    );

    return (
        <div className="grid gap-2 rounded-md border bg-muted/20 p-3 text-sm sm:grid-cols-5">
            <div className="font-medium">
                {t('Achievements')}: {countedAchievements.length}
            </div>
            {Object.entries(medals).map(([medal, count]) => (
                <div key={medal}>
                    {printValue(medal, t)}: {count}
                </div>
            ))}
        </div>
    );
}

function AchievementsTable({
    achievements,
}: {
    achievements: PrintAchievement[];
}) {
    const { t } = useTranslation();
    const { locale } = usePage().props;
    const columns = visibleColumns(achievementColumns(t), achievements);

    return (
        <PrintTableFrame
            columns={columns}
            bodyClassName="divide-y print:text-[10px]"
        >
            {groupAchievements(achievements).map(({ tier, rows }) => (
                <Fragment key={tier}>
                    <tr className="bg-muted/30 print:break-inside-avoid">
                        <td
                            colSpan={columns.length}
                            className="p-2 text-xs font-semibold tracking-wide text-foreground uppercase print:p-1.5 print:text-[9px]"
                        >
                            {tierLabel(rows[0].tournament, locale, t) ??
                                printValue(tier, t)}{' '}
                            · {rows.length}
                        </td>
                    </tr>
                    {rows.map((row, index) => (
                        <tr
                            key={row.id}
                            className="align-top odd:bg-muted/10 print:break-inside-avoid"
                        >
                            <PrintCells
                                columns={columns}
                                row={row}
                                index={index}
                            />
                        </tr>
                    ))}
                </Fragment>
            ))}
        </PrintTableFrame>
    );
}

export function AchievementsSection({
    achievements,
}: {
    achievements: PrintAchievement[];
}) {
    const { t } = useTranslation();

    return (
        <DeferredPrintSection title={t('Achievements')} data="achievements">
            {achievements.length === 0 ? (
                <PrintEmptyText>{t('No achievements yet.')}</PrintEmptyText>
            ) : (
                <div className="space-y-4">
                    <MedalSummary achievements={achievements} />
                    <AchievementsTable achievements={achievements} />
                </div>
            )}
        </DeferredPrintSection>
    );
}
