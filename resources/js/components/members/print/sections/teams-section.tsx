import type { MemberTeamRow } from '@/components/members/member-teams-tab';
import { formatDate } from '@/lib/dates';
import { printValue } from '@/lib/print-values';
import { DeferredPrintSection } from '../print-section';
import { PrintTable } from '../print-table';
import type { PrintColumn } from '../print-table';
import { usePrintText } from '../use-print-text';

// These cells keep their full padding on paper, unlike the other tables.
const FULL_PADDING = 'p-2';

export function TeamsSection({ teams }: { teams: MemberTeamRow[] }) {
    const { t, text } = usePrintText();
    const columns: PrintColumn<MemberTeamRow>[] = [
        { label: 'Team', value: (row) => row.team?.name },
        {
            label: 'Sport',
            value: (row) => row.sport?.name,
            hideWhenEmpty: true,
        },
        {
            label: 'Session',
            value: (row) => row.session?.name,
            hideWhenEmpty: true,
            cellClassName: FULL_PADDING,
        },
        {
            label: 'Role',
            value: (row) => printValue(row.role, t),
            hideWhenEmpty: true,
            cellClassName: FULL_PADDING,
        },
        {
            label: 'Joined on',
            value: (row) => formatDate(row.joined_on),
            hideWhenEmpty: true,
            cellClassName: FULL_PADDING,
        },
        {
            label: 'Left on',
            value: (row) => formatDate(row.left_on),
            hideWhenEmpty: true,
            cellClassName: FULL_PADDING,
        },
    ];

    return (
        <DeferredPrintSection
            title={text('Team memberships')}
            data="memberTeams"
        >
            <PrintTable
                columns={columns}
                rows={teams}
                emptyText={text('No team memberships.')}
            />
        </DeferredPrintSection>
    );
}
