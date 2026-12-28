import { DetailItem } from '@/components/shared/detail-item';
import {
    DetailCard,
    DetailGrid,
    DetailSection,
} from '@/components/shared/detail-section';
import { HomeDistrict } from '@/components/shared/home-district';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { genderLabel } from '@/lib/gender';
import { rankLabel } from '@/lib/ranks';
import type { RankOption } from '@/lib/ranks';
import type { Incharge } from './types';

export function InchargeOverviewTab({
    incharge,
    ranks,
    currentTeamsCount,
}: {
    incharge: Incharge;
    ranks: RankOption[];
    currentTeamsCount: number;
}) {
    const { t } = useTranslation();

    return (
        <DetailCard>
            <DetailSection title={t('Identity')}>
                <DetailGrid>
                    <DetailItem label={t('Name')} value={incharge.full_name} />
                    <DetailItem
                        label={t('English name')}
                        value={incharge.full_name_en}
                    />
                    <DetailItem
                        label={t("Father's name")}
                        value={incharge.father_name}
                    />
                    <DetailItem
                        label={t('Gender')}
                        value={
                            incharge.gender && genderLabel(incharge.gender, t)
                        }
                    />
                    <DetailItem
                        label={t('Date of birth')}
                        value={formatDate(incharge.date_of_birth)}
                    />
                    <DetailItem
                        label={t('Blood group')}
                        value={incharge.blood_group}
                    />
                </DetailGrid>
            </DetailSection>

            <DetailSection title={t('Contact')}>
                <DetailGrid>
                    <DetailItem label={t('Mobile')} value={incharge.mobile} />
                    <DetailItem label={t('Email')} value={incharge.email} />
                    <DetailItem
                        label={t('Home district')}
                        value={
                            <HomeDistrict district={incharge.home_district} />
                        }
                    />
                    <DetailItem
                        label={t('Address')}
                        value={incharge.address}
                        wide
                    />
                </DetailGrid>
            </DetailSection>

            <DetailSection title={t('Service')}>
                <DetailGrid>
                    <DetailItem
                        label={t('PNO')}
                        value={
                            <span className="font-mono">{incharge.pno}</span>
                        }
                    />
                    <DetailItem
                        label={t('Current status')}
                        value={
                            <Badge variant="outline">
                                {incharge.is_active
                                    ? t('Active')
                                    : t('Inactive')}
                            </Badge>
                        }
                    />
                    <DetailItem
                        label={t('Rank')}
                        value={rankLabel(incharge.rank, ranks)}
                    />
                    <DetailItem
                        label={t('Initial rank')}
                        value={rankLabel(incharge.initial_rank, ranks)}
                    />
                    <DetailItem
                        label={t('Joining date')}
                        value={formatDate(incharge.joining_date)}
                    />
                    <DetailItem
                        label={t('Promotion date')}
                        value={formatDate(incharge.promotion_date)}
                    />
                    <DetailItem label={t('Unit')} value={incharge.unit?.name} />
                    <DetailItem
                        label={t('Posting district')}
                        value={incharge.district?.name}
                    />
                    <DetailItem
                        label={t('Current teams')}
                        value={currentTeamsCount}
                    />
                </DetailGrid>
            </DetailSection>

            <DetailSection title={t('Notes')}>
                <DetailGrid>
                    <DetailItem
                        label={t('Remarks')}
                        value={incharge.remarks}
                        wide
                    />
                </DetailGrid>
            </DetailSection>
        </DetailCard>
    );
}
