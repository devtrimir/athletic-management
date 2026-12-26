import { PrintIdentity } from '@/components/print/profile/print-identity';
import { genderLabel } from '@/lib/gender';
import { formatDate, humanize, rankLabel } from '../helpers';
import { DetailsTable, Section } from '../shared';
import type { Coach } from '../types';

export function CoachProfileSection({
    coach,
    t,
}: {
    coach: Coach;
    t: (key: string) => string;
}) {
    return (
        <Section title={t('Profile details')}>
            <PrintIdentity name={coach.full_name} photoPath={coach.photo_path}>
                <DetailsTable
                    rows={[
                        {
                            label: t('PNO'),
                            value: coach.pno ? (
                                <span className="font-mono">{coach.pno}</span>
                            ) : null,
                        },
                        {
                            label: t('Rank'),
                            value: rankLabel(coach),
                        },
                        {
                            label: t('Gender'),
                            value: genderLabel(coach.gender, t),
                        },
                        {
                            label: t('Date of birth'),
                            value: formatDate(coach.date_of_birth),
                        },
                        {
                            label: t('Blood group'),
                            value: coach.blood_group,
                        },
                        {
                            label: t('Status'),
                            value: humanize(coach.coach_status),
                        },
                    ]}
                />
            </PrintIdentity>
        </Section>
    );
}
