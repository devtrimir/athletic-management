import type { MemberTeamRow } from '@/components/members/member-teams-tab';
import type { Member } from '@/components/members/show/types';
import { DetailsTable } from '@/components/print/profile/details-table';
import { PrintIdentity } from '@/components/print/profile/print-identity';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { genderLabel } from '@/lib/gender';
import { statusLabel } from '@/lib/service-status';
import { PrintSection } from '../print-section';

export function IdentitySection({
    member,
    teams,
}: {
    member: Member;
    teams: MemberTeamRow[];
}) {
    const { t } = useTranslation();
    const currentTeamNames = teams
        .filter((row) => !row.left_on)
        .map((row) => row.team?.name)
        .filter(Boolean)
        .join(', ');

    return (
        <PrintSection title={t('Identity and personal details')}>
            <PrintIdentity
                name={member.full_name}
                photoPath={member.photo_path}
            >
                <DetailsTable
                    rows={[
                        {
                            label: 'English name',
                            value: member.full_name_normalized,
                        },
                        {
                            label: 'PNO',
                            value: member.pno && (
                                <span className="font-mono">{member.pno}</span>
                            ),
                        },
                        {
                            label: 'Current status',
                            value: (
                                <Badge variant="outline">
                                    {statusLabel(member.current_status, t)}
                                </Badge>
                            ),
                        },
                        {
                            label: "Father's name",
                            value: member.father_name,
                        },
                        {
                            label: 'Gender',
                            value: genderLabel(member.gender, t),
                        },
                        {
                            label: 'Date of birth',
                            value: formatDate(member.dob),
                        },
                        {
                            label: 'Current team associations',
                            value: currentTeamNames,
                        },
                    ]}
                />
            </PrintIdentity>
        </PrintSection>
    );
}
