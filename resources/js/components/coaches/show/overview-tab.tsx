import { DetailItem } from '@/components/shared/detail-item';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { genderLabel } from '@/lib/gender';
import { LinkedAthleteCard } from './linked-athlete-card';
import type { Coach } from './types';

export function CoachOverviewTab({ coach }: { coach: Coach }) {
    const { t } = useTranslation();
    const teamStatus =
        coach.team_activity_status === 'active' ? t('Active') : t('Inactive');

    return (
        <div className="space-y-4">
            <div className="rounded-xl border bg-card p-6">
                <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
                    <DetailItem
                        label={t('Display name')}
                        value={coach.display_name}
                    />
                    <DetailItem
                        label={t('NIS info')}
                        value={coach.nis_master?.name}
                    />
                    <DetailItem
                        label={t('Rank')}
                        value={coach.rank_master?.name}
                    />
                    <DetailItem label={t('Email')} value={coach.email} />
                    <DetailItem
                        label={t('Gender')}
                        value={genderLabel(coach.gender, t)}
                    />
                    <DetailItem
                        label={t('Date of birth')}
                        value={formatDate(coach.date_of_birth, '—')}
                    />
                    <DetailItem label={t('Address')} value={coach.address} />
                    <DetailItem label={t('Team status')} value={teamStatus} />
                    <DetailItem
                        label={t('Profile status')}
                        value={coach.coach_status && t(coach.coach_status)}
                    />
                    <DetailItem label={t('PNO')} value={coach.pno} />
                    <DetailItem label={t('Mobile')} value={coach.mobile} />
                </dl>
            </div>

            {coach.linked_member && (
                <LinkedAthleteCard member={coach.linked_member} />
            )}
        </div>
    );
}
