import { Deferred } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import type { Counts, Session, Team } from './types';

function Detail({ label, value }: { label: string; value?: ReactNode }) {
    return (
        <div className="grid gap-1">
            <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {label}
            </dt>
            <dd className="text-sm">{value ?? ''}</dd>
        </div>
    );
}

export function OverviewTab({
    team,
    selectedSession,
    sessionStatusLabel,
    counts,
    removedCount,
}: {
    team: Team;
    selectedSession: Session | undefined;
    sessionStatusLabel: string;
    counts?: Counts;
    removedCount: number;
}) {
    const { t } = useTranslation();

    return (
        <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border bg-card p-6">
                <div className="mb-4 flex items-center justify-between gap-4">
                    <div>
                        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                            {t('Team snapshot')}
                        </p>
                        <h2 className="text-lg font-semibold">
                            {t('At-a-glance profile')}
                        </h2>
                    </div>
                    <p className="text-sm text-muted-foreground">
                        {t('Quick context for daily decisions')}
                    </p>
                </div>
                <dl className="grid grid-cols-2 gap-x-8 gap-y-5 md:grid-cols-3">
                    <Detail label={t('Team name')} value={team.name} />
                    <Detail label={t('Sport')} value={team.sport?.name} />
                    <Detail
                        label={t('Session')}
                        value={selectedSession?.name}
                    />
                    <Detail label={t('Location')} value={team.location_label} />
                    <Detail label={t('District')} value={team.district?.name} />
                    <Detail label={t('Unit')} value={team.unit?.name} />
                </dl>
            </div>
            <div className="space-y-3">
                <div className="rounded-2xl border bg-card p-6">
                    <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                        {t('Operational status')}
                    </p>
                    <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                        <Detail
                            label={t('Status')}
                            value={sessionStatusLabel}
                        />
                        <Detail
                            label={t('In-charge')}
                            value={team.current_incharge_name ?? team.in_charge}
                        />
                        <Detail
                            label={t('PNO')}
                            value={team.current_incharge_pno}
                        />
                        <Deferred
                            data="counts"
                            fallback={
                                <div className="h-10 animate-pulse rounded bg-muted" />
                            }
                        >
                            <>
                                <Detail
                                    label={t('Players')}
                                    value={counts?.players_count}
                                />
                                <Detail
                                    label={t('Coaches')}
                                    value={counts?.coaches_count}
                                />
                                <Detail
                                    label={t('Removed')}
                                    value={removedCount}
                                />
                            </>
                        </Deferred>
                    </dl>
                </div>
                <div className="rounded-2xl border bg-muted/40 p-6">
                    <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                        {t('Quick pointers')}
                    </p>
                    <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                        <li>
                            {t(
                                'Selected session roster is used as the source of truth for active membership.',
                            )}
                        </li>
                        <li>
                            {t(
                                'Use Backfill to add history records safely for past sessions.',
                            )}
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
}
