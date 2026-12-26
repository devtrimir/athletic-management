import { DetailsTable } from '@/components/print/profile/details-table';
import { PrintIdentity } from '@/components/print/profile/print-identity';
import { PrintSection } from '@/components/print/profile/print-section';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import { rankLabel } from '@/lib/ranks';
import type { RankOption } from '@/lib/ranks';
import type { Incharge } from '../show/types';

export function OverviewSection({
    incharge,
    ranks,
}: {
    incharge: Incharge;
    ranks: RankOption[];
}) {
    const { t } = useTranslation();

    return (
        <PrintSection title={t('Overview')}>
            <PrintIdentity
                name={incharge.full_name}
                photoPath={incharge.photo_path}
            >
                <DetailsTable
                    rows={[
                        {
                            label: 'PNO',
                            value: incharge.pno && (
                                <span className="font-mono">
                                    {incharge.pno}
                                </span>
                            ),
                        },
                        {
                            label: 'Current status',
                            value: (
                                <Badge variant="outline">
                                    {incharge.is_active
                                        ? t('Active')
                                        : t('Inactive')}
                                </Badge>
                            ),
                        },
                        {
                            label: 'Rank',
                            value: rankLabel(incharge.rank, ranks),
                        },
                        { label: 'Mobile', value: incharge.mobile },
                        { label: 'Email', value: incharge.email },
                        { label: 'Remarks', value: incharge.remarks },
                    ]}
                />
            </PrintIdentity>
        </PrintSection>
    );
}
