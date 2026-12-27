import { usePage } from '@inertiajs/react';
import { InfoRow } from '@/components/shared/info-row';
import { QuickViewSection } from '@/components/shared/quick-view-section';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { resolveRankLabel } from '@/lib/ranks';
import { playableSportDetails, postingLocation } from './helpers';
import type { MemberPreview } from './types';

export function ServiceSection({ data }: { data: MemberPreview }) {
    const { t } = useTranslation();
    const { locale } = usePage().props as { locale: string };

    return (
        <QuickViewSection title={t('Service')}>
            <InfoRow label={t('Posting')} value={postingLocation(data)} />
            <InfoRow
                label={t('Joining date')}
                value={formatDate(data.joining_date)}
            />
            <InfoRow
                label={t('Promotion date')}
                value={formatDate(data.promotion_date)}
            />
            <InfoRow
                label={t('Initial rank')}
                value={
                    data.initial_rank
                        ? resolveRankLabel(
                              data.initial_rank,
                              data.ranks ?? [],
                              locale,
                          )
                        : null
                }
            />
            <InfoRow label={t('Sport')} value={data.sport?.name} />
            <InfoRow label={t('Home address')} value={data.home_address} />
            <InfoRow label={t('Other notes')} value={data.other_notes} />
            <InfoRow
                label={t('Player level')}
                value={data.player_level ? t(data.player_level) : null}
            />
            <InfoRow
                label={t('Player category')}
                value={data.player_category ? t(data.player_category) : null}
            />
            <InfoRow label={t('Team since')} value={data.team_since} />

            {data.playable_sports.length > 0 && (
                <div className="mt-2 space-y-2">
                    <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                        {t('Playable sports')}
                    </p>
                    {data.playable_sports.map((sport) => (
                        <div
                            key={sport.id}
                            className="rounded-md border p-2 text-sm"
                        >
                            <p className="font-medium">{sport.name}</p>
                            <p className="text-xs text-muted-foreground">
                                {playableSportDetails(sport)}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </QuickViewSection>
    );
}
