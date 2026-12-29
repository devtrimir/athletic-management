import type { Member } from '@/components/members/show/types';
import { DetailsTable } from '@/components/print/profile/details-table';
import { PrintTable } from '@/components/print/profile/print-table';
import type { PrintColumn } from '@/components/print/profile/print-table';
import { humanizeValue } from '@/components/shared/change-log/humanize';
import { useTranslation } from '@/hooks/use-translation';
import { printValue } from '@/lib/print-values';
import { PrintSection } from '../print-section';

export function SportsSection({ member }: { member: Member }) {
    const { t } = useTranslation();
    const columns: PrintColumn<Member['playable_sports'][number]>[] = [
        { label: 'Sport', value: (sport) => sport.name },
        {
            label: 'Role / position',
            value: (sport) => sport.role && humanizeValue(sport.role, t),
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
        <PrintSection title={t('Sports and eligibility')}>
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
