import { useTranslation } from '@/hooks/use-translation';
import type { LedgerTotals, MemberPerformanceData } from './types';

function HeadlineCard({
    label,
    value,
}: {
    label: string;
    value: number | string;
}) {
    return (
        <div className="rounded-md border p-3">
            <div className="text-xs text-muted-foreground">{label}</div>
            <div className="text-2xl font-semibold tabular-nums">{value}</div>
        </div>
    );
}

function CountCard({ label, value }: { label: string; value: number }) {
    return (
        <div className="rounded-md border px-3 py-2">
            <div className="text-xs text-muted-foreground">{label}</div>
            <div className="text-lg font-semibold tabular-nums">{value}</div>
        </div>
    );
}

/** Ranks come from the server and ignore the filters; the counts follow them. */
export function PerformanceSummary({
    summary,
    totals,
    currentSessionPoints,
}: {
    summary: MemberPerformanceData['summary'];
    totals: LedgerTotals;
    currentSessionPoints: number;
}) {
    const { t } = useTranslation();

    return (
        <section className="space-y-3">
            <h3 className="text-sm font-semibold">{t('Performance')}</h3>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <HeadlineCard label={t('Points')} value={totals.points} />

                <div className="rounded-md border p-3">
                    <div className="text-xs text-muted-foreground">
                        {t('Current Session')}
                    </div>
                    <div className="truncate text-sm font-medium">
                        {summary.current_session?.name ?? '—'}
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">
                        {t('Current session points')}{' '}
                        <span className="font-medium text-foreground tabular-nums">
                            {currentSessionPoints}
                        </span>
                    </div>
                </div>

                <HeadlineCard
                    label={t('Overall rank')}
                    value={summary.overall_rank ?? '—'}
                />
                <HeadlineCard
                    label={t('Current session rank')}
                    value={summary.current_session_rank ?? '—'}
                />
            </div>

            <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-7">
                <CountCard
                    label={t('Participations')}
                    value={totals.participation_count}
                />
                <CountCard
                    label={t('Achievements')}
                    value={totals.achievement_count}
                />
                <CountCard label={t('Awards')} value={totals.award_count} />
                <CountCard label={t('GOLD')} value={totals.medals.GOLD} />
                <CountCard label={t('SILVER')} value={totals.medals.SILVER} />
                <CountCard label={t('BRONZE')} value={totals.medals.BRONZE} />
                <CountCard label={t('MERIT')} value={totals.medals.MERIT} />
            </div>
        </section>
    );
}
