import { DetailsTable } from '@/components/print/profile/details-table';
import { PrintIdentity } from '@/components/print/profile/print-identity';
import { PrintSection } from '@/components/print/profile/print-section';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { genderLabel } from '@/lib/gender';
import { rankLabel } from '@/lib/ranks';
import type { RankOption } from '@/lib/ranks';
import { statusLabel } from '@/lib/service-status';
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
                            label: 'English name',
                            value: incharge.full_name_en,
                        },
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
                                    {statusLabel(incharge.status, t)}
                                </Badge>
                            ),
                        },
                        {
                            label: 'Rank',
                            value: rankLabel(incharge.rank, ranks),
                        },
                        {
                            label: "Father's name",
                            value: incharge.father_name,
                        },
                        {
                            label: 'Gender',
                            value:
                                incharge.gender &&
                                genderLabel(incharge.gender, t),
                        },
                        {
                            label: 'Date of birth',
                            value: formatDate(incharge.date_of_birth),
                        },
                        { label: 'Blood group', value: incharge.blood_group },
                        { label: 'Mobile', value: incharge.mobile },
                        { label: 'Email', value: incharge.email },
                        { label: 'Address', value: incharge.address },
                        {
                            label: 'Home district',
                            value: incharge.home_district?.name,
                        },
                        {
                            label: 'Posting',
                            value:
                                incharge.unit?.name ?? incharge.district?.name,
                        },
                        {
                            label: 'Joining date',
                            value: formatDate(incharge.joining_date),
                        },
                        {
                            label: 'Initial rank',
                            value: rankLabel(incharge.initial_rank, ranks),
                        },
                        {
                            label: 'Promotion date',
                            value: formatDate(incharge.promotion_date),
                        },
                        { label: 'Remarks', value: incharge.remarks },
                    ]}
                />
            </PrintIdentity>
        </PrintSection>
    );
}
