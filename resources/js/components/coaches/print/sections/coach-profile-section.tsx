import { DetailsTable } from '@/components/print/profile/details-table';
import { PrintIdentity } from '@/components/print/profile/print-identity';
import { PrintSection } from '@/components/print/profile/print-section';
import { genderLabel } from '@/lib/gender';
import { formatDate, humanize, rankLabel } from '../helpers';
import type { Coach } from '../types';

export function CoachProfileSection({
    coach,
    t,
}: {
    coach: Coach;
    t: (key: string) => string;
}) {
    return (
        <PrintSection title={t('Profile details')}>
            <PrintIdentity name={coach.full_name} photoPath={coach.photo_path}>
                <DetailsTable
                    bordered
                    rows={[
                        {
                            label: 'PNO',
                            value: coach.pno ? (
                                <span className="font-mono">{coach.pno}</span>
                            ) : null,
                        },
                        {
                            label: 'Status',
                            value: humanize(coach.coach_status),
                        },
                        {
                            label: 'Rank',
                            value: rankLabel(coach),
                        },
                        {
                            label: "Father's name",
                            value: coach.father_name,
                        },
                        {
                            label: 'Gender',
                            value: genderLabel(coach.gender, t),
                        },
                        {
                            label: 'Date of birth',
                            value: formatDate(coach.date_of_birth),
                        },
                        {
                            label: 'Blood group',
                            value: coach.blood_group,
                        },
                    ]}
                />
            </PrintIdentity>
        </PrintSection>
    );
}
