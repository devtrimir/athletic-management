import { useTranslation } from '@/hooks/use-translation';
import { RankingTable } from './ranking-table';
import type { RankingTableActions } from './ranking-table';
import type { RankingScope, RankingSection } from './types';

function sectionScope({
    dimension,
    dimension_id: id,
}: RankingSection): RankingScope {
    return dimension === 'overall' ? {} : { [dimension]: id ?? '' };
}

/** One group with its totals, and a table for itself or for each subgroup. */
export function RankingGroup({
    group,
    ...actions
}: RankingTableActions & { group: RankingSection }) {
    const { t } = useTranslation();
    const { onOpenResults } = actions;
    const subgroups = group.subgroups ?? [];
    const groupScope = sectionScope(group);

    /** A subgroup only counts the results of its group, so it needs both ids. */
    function subgroupScope(subgroup: RankingSection): RankingScope {
        return { ...groupScope, ...sectionScope(subgroup) };
    }

    return (
        <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                    type="button"
                    className="text-left text-base font-semibold hover:underline"
                    onClick={() =>
                        onOpenResults({
                            title: group.label,
                            scope: groupScope,
                            metric: 'all',
                        })
                    }
                >
                    {group.label}
                </button>
                <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                    <button
                        type="button"
                        className="rounded border px-2 py-1 hover:bg-muted"
                        onClick={() =>
                            onOpenResults({
                                title: `${group.label} · ${t('Points')}`,
                                scope: groupScope,
                                metric: 'points',
                            })
                        }
                    >
                        {t('Points')}: {group.summary.points}
                    </button>
                    <button
                        type="button"
                        className="rounded border px-2 py-1 hover:bg-muted"
                        onClick={() =>
                            onOpenResults({
                                title: `${group.label} · ${t('Achievements')}`,
                                scope: groupScope,
                                metric: 'achievements',
                            })
                        }
                    >
                        {t('Achievements')}: {group.summary.achievement_count}
                    </button>
                </div>
            </div>

            {subgroups.length === 0 ? (
                <RankingTable section={group} scope={groupScope} {...actions} />
            ) : (
                <div className="space-y-4">
                    {subgroups.map((subgroup) => (
                        <div key={subgroup.key} className="space-y-2">
                            <button
                                type="button"
                                className="text-left text-sm font-medium hover:underline"
                                onClick={() =>
                                    onOpenResults({
                                        title: `${group.label} · ${subgroup.label}`,
                                        scope: subgroupScope(subgroup),
                                        metric: 'all',
                                    })
                                }
                            >
                                {subgroup.label}
                            </button>
                            <RankingTable
                                section={subgroup}
                                scope={subgroupScope(subgroup)}
                                {...actions}
                            />
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}
