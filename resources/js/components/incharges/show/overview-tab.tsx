import { DetailItem } from '@/components/shared/detail-item';
import {
    DetailCard,
    DetailGrid,
    DetailSection,
} from '@/components/shared/detail-section';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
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
                </DetailGrid>
            </DetailSection>

            <DetailSection title={t('Contact')}>
                <DetailGrid>
                    <DetailItem label={t('Mobile')} value={incharge.mobile} />
                    <DetailItem label={t('Email')} value={incharge.email} />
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
