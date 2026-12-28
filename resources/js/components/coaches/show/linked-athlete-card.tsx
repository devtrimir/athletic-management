import { Link } from '@inertiajs/react';
import { ExternalLink, UserRound } from 'lucide-react';
import { show as memberShow } from '@/actions/App/Http/Controllers/MemberController';
import PlayerCoachBadge from '@/components/player-coach-badge';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { statusLabel } from '@/lib/service-status';
import type { LinkedMember } from './types';

function AthleteDetail({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <dt className="text-xs font-medium text-muted-foreground">
                {label}
            </dt>
            <dd className="mt-1 text-sm font-medium">{value}</dd>
        </div>
    );
}

/** The athlete profile of a coach who also plays. */
export function LinkedAthleteCard({ member }: { member: LinkedMember }) {
    const { t } = useTranslation();

    return (
        <div className="rounded-xl border bg-card p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                        <UserRound className="h-5 w-5" />
                    </div>
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-semibold text-foreground">
                                {t('Linked Athlete Identity')}
                            </h3>
                            <PlayerCoachBadge
                                memberId={member.id}
                                memberName={member.full_name}
                                pno={member.pno}
                            />
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {t(
                                'This coach also participates as an active player/athlete in sports tournaments.',
                            )}
                        </p>
                    </div>
                </div>
                <Button asChild variant="outline" size="sm">
                    <Link
                        href={memberShow.url(member.id)}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                        {t('View Athlete Profile')}
                    </Link>
                </Button>
            </div>
            <div className="mt-4 grid gap-4 border-t pt-4 sm:grid-cols-3">
                <AthleteDetail
                    label={t('Athlete Name')}
                    value={member.full_name}
                />
                <AthleteDetail label={t('PNO')} value={member.pno || '—'} />
                <AthleteDetail
                    label={t('Current Status')}
                    value={statusLabel(member.current_status ?? 'ACTIVE', t)}
                />
            </div>
        </div>
    );
}
