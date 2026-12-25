import { Award, ShieldCheck } from 'lucide-react';
import { AchievementsHeader } from '@/components/shared/achievements/achievements-header';
import { NoAchievements } from '@/components/shared/achievements/no-achievements';
import { useTranslation } from '@/hooks/use-translation';
import { SpecialAchievementDialog } from './special-achievement-dialog';
import { SpecialAchievementRecord } from './special-achievement-record';
import type {
    SpecialAchievementRoutes,
    SpecialAchievementsData,
} from './types';

/** Recognitions tab shared by the athlete, coach and in-charge profiles. */
export function SpecialAchievementsTab({
    routes,
    data,
    confirmDelete = false,
}: {
    routes: SpecialAchievementRoutes;
    data: SpecialAchievementsData | undefined;
    /** Ask before a record is deleted. */
    confirmDelete?: boolean;
}) {
    const { t } = useTranslation();
    const records = data?.records ?? [];
    const total = data?.summary.total ?? 0;
    const commendationDiscs = data?.summary.commendation_discs ?? 0;

    return (
        <div className="space-y-5">
            <AchievementsHeader
                icon={Award}
                title={t('Special achievements')}
                description={t(
                    'Standalone departmental recognitions, separate from medals and legacy achievements.',
                )}
                totals={[
                    { label: t('Total'), value: total },
                    {
                        label: t('Commendation discs'),
                        value: commendationDiscs,
                    },
                ]}
                action={<SpecialAchievementDialog routes={routes} />}
            />

            <div className="rounded-xl border bg-card">
                <div className="flex flex-wrap items-center gap-3 border-b px-4 py-3">
                    <div className="min-w-0 flex-1">
                        <h3 className="text-sm leading-none font-semibold">
                            {t('Recognition records')}
                        </h3>
                        <p className="mt-1 text-xs text-muted-foreground">
                            {t(
                                'Track the order, authority, place, and protected document for each recognition.',
                            )}
                        </p>
                    </div>
                </div>

                {records.length === 0 ? (
                    <NoAchievements
                        icon={ShieldCheck}
                        title={t('No special achievements recorded')}
                        message={t(
                            'Add commendation discs, appreciation letters, honour certificates, or other standalone recognitions here.',
                        )}
                        action={<SpecialAchievementDialog routes={routes} />}
                    />
                ) : (
                    <div className="divide-y">
                        {records.map((row) => (
                            <SpecialAchievementRecord
                                key={row.id}
                                routes={routes}
                                row={row}
                                confirmDelete={confirmDelete}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
