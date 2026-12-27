import { PrintSection } from '@/components/print/profile/print-section';
import { PrintTable } from '@/components/print/profile/print-table';
import { specialAchievementColumns } from '@/components/print/profile/special-achievement-columns';
import type { SpecialAchievementRow } from '@/components/shared/special-achievements/types';
import { useTranslation } from '@/hooks/use-translation';
import { serialColumn } from './serial-column';

export function SpecialAchievementsSection({
    records,
}: {
    records: SpecialAchievementRow[];
}) {
    const { t } = useTranslation();

    return (
        <PrintSection title={t('Special achievements')}>
            <PrintTable
                columns={[serialColumn(), ...specialAchievementColumns(t)]}
                rows={records}
                emptyText={t('No special achievements yet.')}
            />
        </PrintSection>
    );
}
