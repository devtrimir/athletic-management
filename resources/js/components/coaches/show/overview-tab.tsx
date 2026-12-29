import { DetailItem } from '@/components/shared/detail-item';
import {
    DetailCard,
    DetailGrid,
    DetailSection,
} from '@/components/shared/detail-section';
import { HomeDistrict } from '@/components/shared/home-district';
import { SportCards } from '@/components/shared/sport-cards';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { genderLabel } from '@/lib/gender';
import { rankLabel } from '@/lib/ranks';
import type { RankOption } from '@/lib/ranks';
import { statusLabel } from '@/lib/service-status';
import { LinkedAthleteCard } from './linked-athlete-card';
import type { Coach } from './types';

type OverviewProps = { coach: Coach; ranks: RankOption[] };

function ServiceDetails({ coach, ranks }: OverviewProps) {
    const { t } = useTranslation();
    const teamStatus =
        coach.team_activity_status === 'active' ? t('Active') : t('Inactive');

    return (
        <DetailGrid>
            <DetailItem
                label={t('PNO')}
                value={
                    coach.pno && <span className="font-mono">{coach.pno}</span>
                }
            />
            <DetailItem
                label={t('Profile status')}
                value={
                    coach.coach_status && (
                        <Badge variant="outline">
                            {statusLabel(coach.coach_status, t)}
                        </Badge>
                    )
                }
            />
            <DetailItem label={t('Team status')} value={teamStatus} />
            <DetailItem label={t('Rank')} value={coach.rank_master?.name} />
            <DetailItem
                label={t('Initial rank')}
                value={rankLabel(coach.initial_rank, ranks)}
            />
            <DetailItem
                label={t('Joining date')}
                value={formatDate(coach.joining_date)}
            />
            <DetailItem
                label={t('Promotion date')}
                value={formatDate(coach.promotion_date)}
            />
            <DetailItem label={t('Unit')} value={coach.unit?.name} />
            <DetailItem
                label={t('Posting district')}
                value={coach.district?.name}
            />
            <DetailItem
                label={t('Tier / level')}
                value={coach.tier_master?.label}
            />
            <DetailItem label={t('NIS info')} value={coach.nis_master?.name} />
        </DetailGrid>
    );
}

export function CoachOverviewTab({ coach, ranks }: OverviewProps) {
    const { t } = useTranslation();

    return (
        <div className="space-y-4">
            <DetailCard>
                <DetailSection title={t('Identity')}>
                    <DetailGrid>
                        <DetailItem label={t('Name')} value={coach.full_name} />
                        <DetailItem
                            label={t('English name')}
                            value={coach.full_name_en}
                        />
                        <DetailItem
                            label={t("Father's name")}
                            value={coach.father_name}
                        />
                        <DetailItem
                            label={t('Gender')}
                            value={coach.gender && genderLabel(coach.gender, t)}
                        />
                        <DetailItem
                            label={t('Date of birth')}
                            value={formatDate(coach.date_of_birth)}
                        />
                        <DetailItem
                            label={t('Blood group')}
                            value={coach.blood_group}
                        />
                    </DetailGrid>
                </DetailSection>

                <DetailSection title={t('Contact')}>
                    <DetailGrid>
                        <DetailItem label={t('Mobile')} value={coach.mobile} />
                        <DetailItem label={t('Email')} value={coach.email} />
                        <DetailItem
                            label={t('Home district')}
                            value={
                                <HomeDistrict district={coach.home_district} />
                            }
                        />
                        <DetailItem
                            label={t('Address')}
                            value={coach.address}
                            wide
                        />
                    </DetailGrid>
                </DetailSection>

                <DetailSection title={t('Service')}>
                    <ServiceDetails coach={coach} ranks={ranks} />
                </DetailSection>

                <DetailSection title={t('Sports')}>
                    <SportCards
                        sports={(coach.sports ?? []).map((sport) => ({
                            id: sport.id,
                            name: sport.name,
                            badge: sport.is_primary && (
                                <Badge variant="secondary">
                                    {t('Primary')}
                                </Badge>
                            ),
                            details: [
                                { label: t('Level'), value: sport.level },
                                {
                                    label: t('Sport event'),
                                    value: sport.sport_event,
                                },
                                {
                                    label: t('From'),
                                    value: formatDate(sport.effective_from),
                                },
                                {
                                    label: t('To'),
                                    value: formatDate(sport.effective_to),
                                },
                                { label: t('Notes'), value: sport.notes },
                            ],
                        }))}
                    />
                </DetailSection>

                <DetailSection title={t('Notes')}>
                    <DetailGrid>
                        <DetailItem label={t('Bio')} value={coach.bio} wide />
                    </DetailGrid>
                </DetailSection>
            </DetailCard>

            {coach.linked_member && (
                <LinkedAthleteCard member={coach.linked_member} />
            )}
        </div>
    );
}
