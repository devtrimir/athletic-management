import type { MemberTeamRow } from '@/components/members/member-teams-tab';
import { PrintTable } from '@/components/print/profile/print-table';
import type { PrintColumn } from '@/components/print/profile/print-table';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { printValue } from '@/lib/print-values';
import { DeferredPrintSection } from '../print-section';

// These cells keep their full padding on paper, unlike the other tables.
const FULL_PADDING = 'p-2';

export function TeamsSection({ teams }: { teams: MemberTeamRow[] }) {
    const { t } = useTranslation();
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
        <DeferredPrintSection title={t('Team memberships')} data="memberTeams">
            <PrintTable
                columns={columns}
                rows={teams}
                emptyText={t('No team memberships.')}
            />
        </DeferredPrintSection>
    );
}
