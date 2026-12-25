import { useTranslation } from '@/hooks/use-translation';
import { RankingTable } from './ranking-table';
import type { RankingTableActions } from './ranking-table';
import type { RankingSection } from './types';

/** One group with its totals, and a table for itself or for each subgroup. */
export function RankingGroup({
    group,
    ...actions
}: RankingTableActions & { group: RankingSection }) {
    const { t } = useTranslation();
    const { onOpenResults } = actions;
    const subgroups = group.subgroups ?? [];

    function openResults(
        section: RankingSection,
        title: string,
        metric: string,
    ): void {
        onOpenResults({
            title,
            dimension: section.dimension,
            dimensionId: section.dimension_id,
            metric,
        });
    }

    return (
        <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                    type="button"
                    className="text-left text-base font-semibold hover:underline"
                    onClick={() => openResults(group, group.label, 'all')}
                >
                    {group.label}
                </button>
                <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                    <button
                        type="button"
                        className="rounded border px-2 py-1 hover:bg-muted"
                        onClick={() =>
                            openResults(
                                group,
                                `${group.label} · ${t('Points')}`,
                                'points',
                            )
                        }
                    >
                        {t('Points')}: {group.summary.points}
                    </button>
                    <button
                        type="button"
                        className="rounded border px-2 py-1 hover:bg-muted"
                        onClick={() =>
                            openResults(
                                group,
                                `${group.label} · ${t('Achievements')}`,
                                'achievements',
                            )
                        }
                    >
                        {t('Achievements')}: {group.summary.achievement_count}
                    </button>
                </div>
            </div>

            {subgroups.length === 0 ? (
                <RankingTable section={group} {...actions} />
            ) : (
                <div className="space-y-4">
                    {subgroups.map((subgroup) => (
                        <div key={subgroup.key} className="space-y-2">
                            <button
                                type="button"
                                className="text-left text-sm font-medium hover:underline"
                                onClick={() =>
                                    openResults(
                                        subgroup,
                                        `${group.label} · ${subgroup.label}`,
                                        'all',
                                    )
                                }
                            >
                                {subgroup.label}
                            </button>
                            <RankingTable section={subgroup} {...actions} />
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}
