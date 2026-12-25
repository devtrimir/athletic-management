import { Trophy } from 'lucide-react';
import { destroy } from '@/actions/App/Http/Controllers/InchargeAchievementController';
import { AchievementsHeader } from '@/components/shared/achievements/achievements-header';
import { DeleteAchievementButton } from '@/components/shared/achievements/delete-achievement-button';
import { RecordedAchievementsList } from '@/components/shared/achievements/recorded/recorded-achievements-list';
import { useTranslation } from '@/hooks/use-translation';
import { InchargeAchievementDialog } from './incharge-achievement-dialog';
import type {
    InchargeAchievementOptions,
    InchargeAchievementsData,
} from './types';

export function InchargeAchievementsTab({
    incharge,
    data,
    options,
}: {
    incharge: { id: number };
    data: InchargeAchievementsData | undefined;
    options: InchargeAchievementOptions;
}) {
    const { t } = useTranslation();
    const addButton = (
        <InchargeAchievementDialog incharge={incharge} options={options} />
    );
    const deleteConfirmation = {
        title: t('Remove achievement'),
        description: t('Do you want to remove this achievement?'),
    };

    return (
        <div className="space-y-5">
            <AchievementsHeader
                icon={Trophy}
                title={t('Achievements')}
                description={t(
                    'Medals, positions and certificates of this team prabhari.',
                )}
                totals={[
                    { label: t('Total'), value: data?.summary.total ?? 0 },
                ]}
                action={addButton}
            />
            <div className="rounded-xl border bg-card">
                <RecordedAchievementsList
                    achievements={data?.records ?? []}
                    emptyTitle={t('No achievements yet.')}
                    emptyMessage={t(
                        'Add medals, positions or certificates that the team prabhari earned.',
                    )}
                    addButton={addButton}
                    showPosition
                    renderActions={(achievement) => (
                        <>
                            <InchargeAchievementDialog
                                incharge={incharge}
                                achievement={achievement}
                                options={options}
                            />
                            <DeleteAchievementButton
                                url={destroy.url({ incharge, achievement })}
                                confirmation={deleteConfirmation}
                            />
                        </>
                    )}
                />
            </div>
        </div>
    );
}
