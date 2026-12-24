import type { Member } from '@/components/members/show/types';
import { printValue } from '@/lib/print-values';
import { DetailsTable } from '../details-table';
import { PrintSection } from '../print-section';
import { PrintTable } from '../print-table';
import type { PrintColumn } from '../print-table';
import { usePrintText } from '../use-print-text';

export function SportsSection({ member }: { member: Member }) {
    const { t, text } = usePrintText();
    const columns: PrintColumn<Member['playable_sports'][number]>[] = [
        { label: 'Sport', value: (sport) => sport.name },
        {
            label: 'Role / position',
            value: (sport) => printValue(sport.role, t),
            hideWhenEmpty: true,
        },
        {
            label: 'Position',
            value: (sport) => sport.position,
            hideWhenEmpty: true,
        },
        {
            label: 'Sport event',
            value: (sport) => sport.sport_event,
            hideWhenEmpty: true,
        },
        {
            label: 'Weight',
            value: (sport) => sport.weight,
            hideWhenEmpty: true,
        },
        { label: 'Notes', value: (sport) => sport.notes, hideWhenEmpty: true },
    ];

    return (
        <PrintSection title={text('Sports and eligibility')}>
            <div className="space-y-3">
                <DetailsTable
                    rows={[
                        {
                            label: 'Category',
                            value: printValue(member.player_category, t),
                        },
                        {
                            label: 'Level',
                            value: printValue(member.player_level, t),
                        },
                    ]}
                />
                <PrintTable
                    columns={columns}
                    rows={member.playable_sports}
                    emptyText="—"
                />
            </div>
        </PrintSection>
    );
}
