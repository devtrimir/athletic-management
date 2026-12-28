import { InfoRow } from '@/components/shared/info-row';
import { QuickViewSection } from '@/components/shared/quick-view-section';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { genderLabel } from '@/lib/gender';
import { statusLabel } from '@/lib/service-status';
import { teamStatusLabel } from './helpers';
import type { CoachPreview } from './types';

export function ProfileSections({ data }: { data: CoachPreview }) {
    const { t } = useTranslation();

    return (
        <>
            <QuickViewSection title={t('Profile')}>
                <InfoRow label={t('Display name')} value={data.display_name} />
                <InfoRow label={t("Father's name")} value={data.father_name} />
                <InfoRow label={t('Email')} value={data.email} />
                <InfoRow
                    label={t('Gender')}
                    value={genderLabel(data.gender, t)}
                />
                <InfoRow
                    label={t('Date of birth')}
                    value={formatDate(data.date_of_birth)}
                />
                <InfoRow
                    label={t('Team status')}
                    value={teamStatusLabel(data, t)}
                />
                <InfoRow
                    label={t('Profile status')}
                    value={statusLabel(data.coach_status, t)}
                />
                <InfoRow
                    label={t('Home district')}
                    value={data.home_district?.name}
                />
                <InfoRow label={t('Address')} value={data.address} />
                <InfoRow
                    label={t('Joining date')}
                    value={formatDate(data.joining_date)}
                />
                <InfoRow label={t('Initial rank')} value={data.initial_rank} />
                <InfoRow
                    label={t('Promotion date')}
                    value={formatDate(data.promotion_date)}
                />
                <InfoRow label={t('Bio')} value={data.bio} />
            </QuickViewSection>

            <QuickViewSection title={t('Contact')}>
                <InfoRow label={t('Mobile')} value={data.mobile} />
            </QuickViewSection>
        </>
    );
}
