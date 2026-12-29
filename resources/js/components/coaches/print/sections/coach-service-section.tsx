import { DetailsTable } from '@/components/print/profile/details-table';
import { PrintSection } from '@/components/print/profile/print-section';
import { rankLabel } from '@/lib/ranks';
import type { RankOption } from '@/lib/ranks';
import { formatDate } from '../helpers';
import type { Coach } from '../types';

export function CoachServiceSection({
    coach,
    ranks,
    t,
}: {
    coach: Coach;
    ranks: RankOption[];
    t: (key: string) => string;
}) {
    return (
        <PrintSection title={t('Service and contact')}>
            <DetailsTable
                bordered
                rows={[
                    {
                        label: 'Mobile',
                        value: coach.mobile,
                    },
                    {
                        label: 'Email',
                        value: coach.email,
                    },
                    {
                        label: 'Address',
                        value: coach.address,
                    },
                    {
                        label: 'Home district',
                        value: coach.home_district?.name,
                    },
                    {
                        label: 'Unit',
                        value: coach.unit?.name,
                    },
                    {
                        label: 'District',
                        value: coach.district?.name,
                    },
                    {
                        label: 'Joining date',
                        value: formatDate(coach.joining_date),
                    },
                    {
                        label: 'Initial rank',
                        value: rankLabel(coach.initial_rank, ranks),
                    },
                    {
                        label: 'Promotion date',
                        value: formatDate(coach.promotion_date),
                    },
                    {
                        label: 'Tier / level',
                        value: coach.tier_master?.label,
                    },
                    {
                        label: 'NIS info',
                        value: coach.nis_master?.name,
                    },
                    {
                        label: 'Bio',
                        value: coach.bio,
                    },
                ]}
            />
        </PrintSection>
    );
}
