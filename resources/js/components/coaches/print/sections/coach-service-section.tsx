import { DetailsTable } from '@/components/print/profile/details-table';
import { PrintSection } from '@/components/print/profile/print-section';
import type { Coach } from '../types';

export function CoachServiceSection({
    coach,
    t,
}: {
    coach: Coach;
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
                        label: 'Unit',
                        value: coach.unit?.name,
                    },
                    {
                        label: 'District',
                        value: coach.district?.name,
                    },
                    {
                        label: 'Address',
                        value: coach.address,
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
