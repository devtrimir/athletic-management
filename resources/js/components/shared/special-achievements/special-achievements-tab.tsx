import { Award, ShieldCheck } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import { SpecialAchievementDialog } from './special-achievement-dialog';
import { SpecialAchievementRecord } from './special-achievement-record';
import type {
    SpecialAchievementRoutes,
    SpecialAchievementsData,
} from './types';

/** Recognitions tab shared by the athlete and coach profiles. */
export function SpecialAchievementsTab({
    routes,
    data,
}: {
    routes: SpecialAchievementRoutes;
    data: SpecialAchievementsData | undefined;
}) {
    const { t } = useTranslation();
    const records = data?.records ?? [];
    const total = data?.summary.total ?? 0;
    const commendationDiscs = data?.summary.commendation_discs ?? 0;

    return (
        <div className="space-y-5">
            <div className="flex flex-col gap-3 rounded-lg border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                    <div className="flex items-center gap-2">
                        <div className="rounded-md bg-primary/10 p-2 text-primary">
                            <Award className="size-4" />
                        </div>
                        <div>
                            <h3 className="text-sm font-semibold">
                                {t('Special achievements')}
                            </h3>
                            <p className="text-xs text-muted-foreground">
                                {t(
                                    'Standalone departmental recognitions, separate from medals and legacy achievements.',
                                )}
                            </p>
                        </div>
                    </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-5 sm:justify-end">
                    <div className="text-right">
                        <div className="text-xs font-medium text-muted-foreground">
                            {t('Total')}
                        </div>
                        <div className="text-2xl font-semibold tabular-nums">
                            {total}
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-xs font-medium text-muted-foreground">
                            {t('Commendation discs')}
                        </div>
                        <div className="text-2xl font-semibold tabular-nums">
                            {commendationDiscs}
                        </div>
                    </div>
                    <SpecialAchievementDialog routes={routes} />
                </div>
            </div>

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
                    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
                        <div className="rounded-full bg-muted p-3 text-muted-foreground">
                            <ShieldCheck className="size-6" />
                        </div>
                        <h4 className="mt-4 text-sm font-semibold">
                            {t('No special achievements recorded')}
                        </h4>
                        <p className="mt-1 max-w-md text-sm text-muted-foreground">
                            {t(
                                'Add commendation discs, appreciation letters, honour certificates, or other standalone recognitions here.',
                            )}
                        </p>
                        <div className="mt-5">
                            <SpecialAchievementDialog routes={routes} />
                        </div>
                    </div>
                ) : (
                    <div className="divide-y">
                        {records.map((row) => (
                            <SpecialAchievementRecord
                                key={row.id}
                                routes={routes}
                                row={row}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
