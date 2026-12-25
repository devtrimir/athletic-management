import type { MemberTeamRow } from '@/components/members/member-teams-tab';
import type { Member } from '@/components/members/show/types';
import { PrintIdentity } from '@/components/print/profile/print-identity';
import { Badge } from '@/components/ui/badge';
import { genderLabel } from '@/lib/coach';
import { formatDate } from '@/lib/dates';
import { printValue } from '@/lib/print-values';
import { DetailsTable } from '../details-table';
import { PrintSection } from '../print-section';
import { usePrintText } from '../use-print-text';

export function IdentitySection({
    member,
    teams,
}: {
    member: Member;
    teams: MemberTeamRow[];
}) {
    const { t, text } = usePrintText();
    const currentTeamNames = teams
        .filter((row) => !row.left_on)
        .map((row) => row.team?.name)
        .filter(Boolean)
        .join(', ');

    return (
        <PrintSection title={text('Identity and personal details')}>
            <PrintIdentity
                name={member.full_name}
                photoPath={member.photo_path}
            >
                <DetailsTable
                    rows={[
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
                                    {printValue(member.current_status, t)}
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
