import type { SpecialAchievementRow } from '@/components/shared/special-achievements/types';
import { formatDate } from '@/lib/dates';
import { printValue } from '@/lib/print-values';
import { DeferredPrintSection } from '../print-section';
import { PrintTable } from '../print-table';
import type { PrintColumn } from '../print-table';
import { usePrintText } from '../use-print-text';

export function SpecialAchievementsSection({
    records,
}: {
    records: SpecialAchievementRow[];
}) {
    const { t, text } = usePrintText();
    const columns: PrintColumn<SpecialAchievementRow>[] = [
        {
            label: 'Achievement type',
            value: (row) => printValue(row.achievement_type, t),
        },
        { label: 'Title', value: (row) => row.title },
        {
            label: 'Awarded on',
            value: (row) => formatDate(row.awarded_on),
            hideWhenEmpty: true,
        },
        {
            label: 'Issuing authority',
            value: (row) => row.issuing_authority,
            hideWhenEmpty: true,
        },
        {
            label: 'Order reference',
            value: (row) => row.order_reference,
            hideWhenEmpty: true,
        },
        { label: 'Place', value: (row) => row.place, hideWhenEmpty: true },
        { label: 'Remarks', value: (row) => row.remarks, hideWhenEmpty: true },
    ];

    return (
        <DeferredPrintSection
            title={text('Special achievements')}
            data="specialAchievements"
        >
            <PrintTable columns={columns} rows={records} emptyText="—" />
        </DeferredPrintSection>
    );
}
