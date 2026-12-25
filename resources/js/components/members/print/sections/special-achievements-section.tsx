import { specialAchievementColumns } from '@/components/print/profile/special-achievement-columns';
import type { SpecialAchievementRow } from '@/components/shared/special-achievements/types';
import { DeferredPrintSection } from '../print-section';
import { PrintTable } from '../print-table';
import { usePrintText } from '../use-print-text';

export function SpecialAchievementsSection({
    records,
}: {
    records: SpecialAchievementRow[];
}) {
    const { t, text } = usePrintText();

    return (
        <DeferredPrintSection
            title={text('Special achievements')}
            data="specialAchievements"
        >
            <PrintTable
                columns={specialAchievementColumns(t)}
                rows={records}
                emptyText="—"
            />
        </DeferredPrintSection>
    );
}
