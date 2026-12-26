import { PrintTable } from '@/components/print/profile/print-table';
import { specialAchievementColumns } from '@/components/print/profile/special-achievement-columns';
import type { SpecialAchievementRow } from '@/components/shared/special-achievements/types';
import { useTranslation } from '@/hooks/use-translation';
import { DeferredPrintSection } from '../print-section';

export function SpecialAchievementsSection({
    records,
}: {
    records: SpecialAchievementRow[];
}) {
    const { t } = useTranslation();

    return (
        <DeferredPrintSection
            title={t('Special achievements')}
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
