import { InfoRow } from '@/components/shared/info-row';
import { QuickViewSection } from '@/components/shared/quick-view-section';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { genderLabel } from '@/lib/gender';
import { teamStatusLabel } from './helpers';
import type { CoachPreview } from './types';

export function ProfileSections({ data }: { data: CoachPreview }) {
    const { t } = useTranslation();

    return (
        <>
            <QuickViewSection title={t('Profile')}>
                <InfoRow label={t('Display name')} value={data.display_name} />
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
                    value={data.coach_status && t(data.coach_status)}
                />
                <InfoRow label={t('Address')} value={data.address} />
                <InfoRow label={t('Bio')} value={data.bio} />
            </QuickViewSection>

            <QuickViewSection title={t('Contact')}>
                <InfoRow label={t('Mobile')} value={data.mobile} />
            </QuickViewSection>
        </>
    );
}
