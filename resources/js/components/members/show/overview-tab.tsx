import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { playerCategoryLabel } from '@/lib/player-category';
import { resolveRankLabel } from '@/lib/ranks';
import type { RankOption } from '@/lib/ranks';
import { displayPostingLocation, statusLabel } from './helpers';
import type { Member } from './types';

function detail(label: string, value: ReactNode) {
    return (
        <div className="grid gap-1">
            <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {label}
            </dt>
            <dd className="text-sm">
                {value ?? <span className="text-muted-foreground">—</span>}
            </dd>
        </div>
    );
}

function SportDetail({
    label,
    value,
    className,
}: {
    label: string;
    value: string | null | undefined;
    className?: string;
}) {
    if (!value) {
        return null;
    }

    return (
        <div className="space-y-0.5">
            <div className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                {label}
            </div>
            <div className={className}>{value}</div>
        </div>
    );
}

function PlayableSports({ sports }: { sports: Member['playable_sports'] }) {
    const { t } = useTranslation();

    if (sports.length === 0) {
        return null;
    }

    return (
        <section className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">
                {t('Playable sports')}
            </h3>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {sports.map((sport) => (
                    <div key={sport.id} className="rounded-md border p-3">
                        <div className="font-medium">{sport.name}</div>
                        <div className="mt-2 space-y-2 text-sm">
                            <SportDetail
                                label={t('Role / position')}
                                value={sport.role}
                            />
                            <SportDetail
                                label={t('Position')}
                                value={sport.position}
                            />
                            <SportDetail
                                label={t('Sport event')}
                                value={sport.sport_event}
                            />
                            <SportDetail
                                label={t('Weight')}
                                value={sport.weight}
                            />
                            <SportDetail
                                label={t('Notes')}
                                value={sport.notes}
                                className="text-muted-foreground"
                            />
                            {!sport.role && !sport.position && !sport.notes && (
                                <div className="text-sm text-muted-foreground">
                                    —
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}

export function OverviewTab({
    member,
    ranks,
}: {
    member: Member;
    ranks: RankOption[];
}) {
    const { t } = useTranslation();
    const { locale } = usePage().props;

    return (
        <div className="rounded-xl border bg-card p-6">
            <div className="space-y-6">
                <section className="space-y-3">
                    <h3 className="text-sm font-semibold text-foreground">
                        {t('Identity')}
                    </h3>
                    <dl className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 xl:grid-cols-3">
                        {detail(t('Name'), member.full_name)}
                        {detail(t("Father's name"), member.father_name)}
                        {detail(
                            t('Gender'),
                            t(
                                member.gender === 'M'
                                    ? 'Male'
                                    : member.gender === 'F'
                                      ? 'Female'
                                      : 'Other gender',
                            ),
                        )}
                        {detail(t('Date of birth'), formatDate(member.dob))}
                        {detail(t('Mobile'), member.mobile)}
                        {member.blood_group &&
                            detail(t('Blood group'), member.blood_group)}
                        {member.caste && detail(t('Caste'), member.caste)}
                    </dl>
                </section>

                <section className="space-y-3">
                    <h3 className="text-sm font-semibold text-foreground">
                        {t('Service')}
                    </h3>
                    <dl className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 xl:grid-cols-3">
                        {detail(
                            t('PNO'),
                            <span className="font-mono">{member.pno}</span>,
                        )}
                        {detail(
                            t('Current status'),
                            <Badge variant="outline">
                                {statusLabel(member.current_status, t)}
                            </Badge>,
                        )}
                        {detail(
                            t('Rank'),
                            member.rank
                                ? resolveRankLabel(member.rank, ranks, locale)
                                : null,
                        )}
                        {detail(
                            t('Joining date'),
                            formatDate(member.joining_date),
                        )}
                        {detail(
                            t('Home district'),
                            member.home_district?.name ? (
                                <span className="inline-flex items-center gap-1.5">
                                    <span>{member.home_district.name}</span>
                                    {member.home_district.is_other && (
                                        <Badge
                                            variant="outline"
                                            className="border-muted-foreground/30 px-1.5 py-0 text-[10px] font-normal text-muted-foreground"
                                        >
                                            {t('Out of State')}
                                        </Badge>
                                    )}
                                </span>
                            ) : null,
                        )}
                        {detail(t('Posting'), displayPostingLocation(member))}
                        {detail(
                            t('Category'),
                            playerCategoryLabel(member.player_category, t),
                        )}
                        {detail(t('Level'), t(member.player_level))}
                        {member.initial_rank &&
                            detail(
                                t('Initial rank'),
                                resolveRankLabel(
                                    member.initial_rank,
                                    ranks,
                                    locale,
                                ),
                            )}
                        {member.promotion_date &&
                            detail(
                                t('Promotion date'),
                                formatDate(member.promotion_date),
                            )}
                        {member.team_since &&
                            detail(
                                t('Team since'),
                                formatDate(member.team_since),
                            )}
                        {member.home_address &&
                            detail(t('Home address'), member.home_address)}
                        {member.other_notes &&
                            detail(t('Other notes'), member.other_notes)}
                    </dl>
                </section>

                <PlayableSports sports={member.playable_sports} />
            </div>
        </div>
    );
}
