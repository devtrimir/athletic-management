import type { Member } from '@/components/members/show/types';
import { formatDate } from '@/lib/dates';
import { resolveRankLabel } from '@/lib/ranks';
import type { RankOption } from '@/lib/ranks';
import { DetailsTable } from '../details-table';
import { PrintSection } from '../print-section';
import { usePrintText } from '../use-print-text';

export function ServiceSection({
    member,
    ranks,
}: {
    member: Member;
    ranks: RankOption[];
}) {
    const { text, locale } = usePrintText();

    return (
        <PrintSection title={text('Service and posting')}>
            <DetailsTable
                rows={[
                    {
                        label: 'Joining date',
                        value: formatDate(member.joining_date),
                    },
                    {
                        label: 'Promotion date',
                        value: formatDate(member.promotion_date),
                    },
                    {
                        label: 'Rank',
                        value: resolveRankLabel(member.rank, ranks, locale),
                    },
                    {
                        label: 'Home district',
                        value: member.home_district?.name,
                    },
                    {
                        // The print names the district first; the profile page names the unit first.
                        label: 'Posting',
                        value:
                            member.posting_district?.name ??
                            member.current_unit?.name,
                    },
                    {
                        label: 'Team since',
                        value: formatDate(member.team_since),
                    },
                    {
                        label: 'Initial rank',
                        value: resolveRankLabel(
                            member.initial_rank,
                            ranks,
                            locale,
                        ),
                    },
                ]}
            />
        </PrintSection>
    );
}
