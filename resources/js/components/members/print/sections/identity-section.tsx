import type { MemberTeamRow } from '@/components/members/member-teams-tab';
import type { Member } from '@/components/members/show/types';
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
            <div className="flex items-start gap-4 print:gap-3">
                <div className="min-w-0 flex-1 space-y-3 print:space-y-2">
                    <div>
                        <div className="text-2xl leading-tight font-bold text-foreground print:text-[16px]">
                            {member.full_name}
                        </div>
                        <div className="mt-2 border-b border-neutral-200 print:mt-1.5" />
                    </div>
                    <DetailsTable
                        rows={[
                            {
                                label: 'PNO',
                                value: member.pno && (
                                    <span className="font-mono">
                                        {member.pno}
                                    </span>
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
                </div>
                <div className="size-28 shrink-0 overflow-hidden rounded-md border bg-muted print:size-24">
                    {member.photo_path ? (
                        <img
                            src={`/storage/${member.photo_path}`}
                            alt={member.full_name}
                            className="size-full object-cover"
                        />
                    ) : (
                        <div className="flex size-full items-center justify-center px-2 text-center text-xs text-muted-foreground print:text-[9px]">
                            {t('No photo')}
                        </div>
                    )}
                </div>
            </div>
        </PrintSection>
    );
}
