import { InfoRow } from '@/components/shared/info-row';
import { QuickViewSection } from '@/components/shared/quick-view-section';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { genderLabel } from '@/lib/gender';
import type { MemberPreview } from './types';

export function PersonalSection({ data }: { data: MemberPreview }) {
    const { t } = useTranslation();

    return (
        <QuickViewSection title={t('Personal')}>
            <InfoRow label={t("Father's name")} value={data.father_name} />
            <InfoRow label={t('Date of birth')} value={formatDate(data.dob)} />
            <InfoRow
                label={t('Gender')}
                value={genderLabel(data.gender, t) || null}
            />
            <InfoRow label={t('Blood group')} value={data.blood_group} />
            <InfoRow label={t('Caste')} value={data.caste} />
            <InfoRow label={t('Mobile')} value={data.mobile} />
            <InfoRow label={t('Email')} value={data.email} />
            <InfoRow
                label={t('Home district')}
                value={data.home_district?.name}
            />
        </QuickViewSection>
    );
}
